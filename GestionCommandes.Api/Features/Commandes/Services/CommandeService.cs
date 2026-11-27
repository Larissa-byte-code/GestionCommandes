using GestionCommandes.Api.Data;
using GestionCommandes.Api.Entities;
using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Shared;
using Microsoft.EntityFrameworkCore;

namespace GestionCommandes.Api.Features.Commandes.Services;

public class CommandeService(AppDbContext db) : ICommandeService
{
    public async Task<PagedResponse<CommandeListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        int? clientId,
        CancellationToken cancellationToken = default)
    {
        var currentPage = page is null or < 1 ? 1 : page.Value;
        var currentSize = pageSize switch
        {
            null or < 1 => 20,
            > 50 => 50,
            _ => pageSize.Value
        };

        var query = db.Commandes.AsNoTracking().AsQueryable();
        if (clientId.HasValue)
        {
            query = query.Where(commande => commande.IDClient == clientId.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var totalPages = totalCount == 0
            ? 0
            : (int)Math.Ceiling(totalCount / (double)currentSize);

        var items = await query
            .OrderByDescending(commande => commande.Date)
            .ThenByDescending(commande => commande.IDCommande)
            .Skip((currentPage - 1) * currentSize)
            .Take(currentSize)
            .Select(commande => new CommandeListItemResponse(
                commande.IDCommande,
                commande.NumeroInterneCommande,
                commande.IDClient,
                new CommandeClientResponse(
                    commande.Client.IDClient,
                    commande.Client.Civilite,
                    commande.Client.Nom,
                    commande.Client.Prenom,
                    commande.Client.Adresse,
                    commande.Client.CodePostal,
                    commande.Client.Ville,
                    commande.Client.Pays,
                    commande.Client.Telephone,
                    commande.Client.Email,
                    null
                ),
                commande.Date,
                null,
                commande.Total
            ))
            .ToListAsync(cancellationToken);

        return new PagedResponse<CommandeListItemResponse>(
            items,
            currentPage,
            currentSize,
            totalCount,
            totalPages
        );
    }

    public async Task<CommandeDetailsResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var commande = await db.Commandes
            .AsNoTracking()
            .Include(item => item.Client)
            .Include(item => item.Lignes)
            .FirstOrDefaultAsync(item => item.IDCommande == id, cancellationToken);

        return commande is null ? null : ToDetailsResponse(commande);
    }

    public async Task<CommandeDetailsResponse> CreateAsync(
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        await EnsureClientExistsAsync(request.ClientId, cancellationToken);
        var lignes = await BuildLinesAsync(request.Lignes, cancellationToken);

        var commande = new Commande
        {
            NumeroInterneCommande = $"CMD-{Guid.NewGuid():N}".ToUpperInvariant(),
            Date = DateOnly.FromDateTime(DateTime.UtcNow),
            IDClient = request.ClientId,
            Total = lignes.Sum(ligne => ligne.Total),
            Lignes = lignes
        };

        db.Commandes.Add(commande);
        await db.SaveChangesAsync(cancellationToken);

        var created = await GetByIdAsync(commande.IDCommande, cancellationToken);
        return created ?? throw new InvalidOperationException(
            "La commande créée n'a pas pu être rechargée.");
    }

    public async Task<bool> UpdateAsync(
        int id,
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        var commande = await db.Commandes
            .Include(item => item.Lignes)
            .FirstOrDefaultAsync(item => item.IDCommande == id, cancellationToken);

        if (commande is null)
        {
            return false;
        }

        await EnsureClientExistsAsync(request.ClientId, cancellationToken);
        var lignes = await BuildLinesAsync(request.Lignes, cancellationToken);

        db.LignesCommande.RemoveRange(commande.Lignes);
        commande.Lignes.Clear();
        foreach (var ligne in lignes)
        {
            commande.Lignes.Add(ligne);
        }

        commande.IDClient = request.ClientId;
        commande.Total = lignes.Sum(ligne => ligne.Total);

        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var commande = await db.Commandes
            .FirstOrDefaultAsync(item => item.IDCommande == id, cancellationToken);

        if (commande is null)
        {
            return false;
        }

        db.Commandes.Remove(commande);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task EnsureClientExistsAsync(
        int clientId,
        CancellationToken cancellationToken)
    {
        var exists = await db.Clients.AnyAsync(
            client => client.IDClient == clientId,
            cancellationToken
        );

        if (!exists)
        {
            throw new ArgumentException("Le client sélectionné n'existe plus.");
        }
    }

    private async Task<List<LigneCommande>> BuildLinesAsync(
        IReadOnlyList<CreateLigneCommandeRequest> requestedLines,
        CancellationToken cancellationToken)
    {
        if (requestedLines is null || requestedLines.Count == 0)
        {
            throw new ArgumentException("Ajoutez au moins un produit à la commande.");
        }

        if (requestedLines.Any(line => line.ProduitId <= 0 || line.Quantite <= 0))
        {
            throw new ArgumentException(
                "Chaque produit doit être valide et avoir une quantité supérieure à zéro.");
        }

        var productIds = requestedLines.Select(line => line.ProduitId).ToArray();
        if (productIds.Distinct().Count() != productIds.Length)
        {
            throw new ArgumentException(
                "Un même produit ne peut apparaître qu'une seule fois dans la commande.");
        }

        var produits = await db.Produits
            .AsNoTracking()
            .Where(produit => productIds.Contains(produit.IDProduit))
            .ToDictionaryAsync(produit => produit.IDProduit, cancellationToken);

        if (produits.Count != productIds.Length)
        {
            throw new ArgumentException("Un produit sélectionné n'existe plus.");
        }

        return requestedLines.Select(requested =>
        {
            var produit = produits[requested.ProduitId];
            var total = produit.Prix * requested.Quantite;
            return new LigneCommande
            {
                ProduitId = produit.IDProduit,
                Reference = produit.Reference,
                Libelle = produit.Libelle,
                Quantite = requested.Quantite,
                Prix = produit.Prix,
                Total = total
            };
        }).ToList();
    }

    private static CommandeDetailsResponse ToDetailsResponse(Commande commande)
    {
        var client = commande.Client;
        var clientResponse = new CommandeClientResponse(
            client.IDClient,
            client.Civilite,
            client.Nom,
            client.Prenom,
            client.Adresse,
            client.CodePostal,
            client.Ville,
            client.Pays,
            client.Telephone,
            client.Email,
            client.Photo is null ? null : Convert.ToBase64String(client.Photo)
        );
        var lignes = commande.Lignes
            .Select(ligne => new CommandeLigneResponse(
                ligne.ProduitId,
                ligne.Reference,
                ligne.Libelle,
                ligne.Quantite,
                ligne.Prix,
                ligne.Total
            ))
            .ToList();

        return new CommandeDetailsResponse(
            commande.IDCommande,
            commande.NumeroInterneCommande,
            commande.IDClient,
            clientResponse,
            commande.Date,
            null,
            commande.Total,
            lignes
        );
    }
}
