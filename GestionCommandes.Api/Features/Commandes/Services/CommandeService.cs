// GestionCommandes.Api/Features/Commandes/Services/CommandeService.cs
using GestionCommandes.Api.Data;
using GestionCommandes.Api.Entities;
using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Shared;
using Microsoft.EntityFrameworkCore;

namespace GestionCommandes.Api.Features.Commandes.Services;

/// <summary>
/// Contient toute la logique métier des Commandes : validation, copie des prix produits et calcul des totaux.
/// </summary>
public class CommandeService(AppDbContext db) : ICommandeService
{
    public async Task<PagedResponse<CommandeListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        int? clientId,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default)
    {
        // 1. Sécurisation de la pagination
        var currentPage = page is null or < 1 ? 1 : page.Value;
        var currentSize = pageSize switch
        {
            null or < 1 => 20,
            > 50 => 50,
            _ => pageSize.Value
        };

        var query = db.Commandes.AsNoTracking();

        // 2. Filtre optionnel par client (utile quand on clique sur le bouton "Commandes" depuis une fiche client)
        if (clientId.HasValue)
        {
            query = query.Where(c => c.IDClient == clientId.Value);
        }

        // 3. Recherche globale sur le numéro de commande ou le nom du client associé
        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{EscapeLikePattern(search.Trim())}%";
            query = query.Where(c =>
                EF.Functions.Like(c.NumeroInterneCommande, pattern, "\\") ||
                EF.Functions.Like(c.Client.Nom, pattern, "\\"));
        }

        // 4. Tri dynamique (par défaut : commandes les plus récentes en premier)
        query = (sortBy?.Trim().ToLowerInvariant(), desc) switch
        {
            ("numero", false) => query.OrderBy(c => c.NumeroInterneCommande).ThenBy(c => c.IDCommande),
            ("numero", true)  => query.OrderByDescending(c => c.NumeroInterneCommande).ThenByDescending(c => c.IDCommande),
            ("total", false)  => query.OrderBy(c => c.Total).ThenBy(c => c.IDCommande),
            ("total", true)   => query.OrderByDescending(c => c.Total).ThenByDescending(c => c.IDCommande),
            ("date", false)   => query.OrderBy(c => c.Date).ThenBy(c => c.IDCommande),
            _                 => query.OrderByDescending(c => c.Date).ThenByDescending(c => c.IDCommande)
        };

        // 5. Comptage total et récupération de la page demandée
        var totalCount = await query.CountAsync(cancellationToken);
        var totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)currentSize);

        var items = await query
            .Skip((currentPage - 1) * currentSize)
            .Take(currentSize)
            .Select(c => new CommandeListItemResponse(
                c.IDCommande,
                c.NumeroInterneCommande,
                c.Date,
                c.Total,
                c.IDClient,
                // Concatène Civilité + Nom + Prénom directement dans la requête SQL
                $"{c.Client.Civilite} {c.Client.Nom} {c.Client.Prenom}".Trim()
            ))
            .ToListAsync(cancellationToken);

        return new PagedResponse<CommandeListItemResponse>(
            items, currentPage, currentSize, totalCount, totalPages);
    }

    public async Task<CommandeDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // Charge la commande, le nom du client et toutes ses lignes en une seule requête SQL optimisée
        return await db.Commandes
            .AsNoTracking()
            .Where(c => c.IDCommande == id)
            .Select(c => new CommandeDetailResponse(
                c.IDCommande,
                c.NumeroInterneCommande,
                c.Date,
                c.Total,
                c.Observations,
                c.IDClient,
                $"{c.Client.Civilite} {c.Client.Nom} {c.Client.Prenom}".Trim(),
                c.Lignes.Select(l => new LigneCommandeResponse(
                    l.IDLigneCommande,
                    l.ProduitId,
                    l.Reference,
                    l.Libelle,
                    l.Quantite,
                    l.Prix,
                    l.Total
                )).ToList()
            ))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<CommandeDetailResponse> CreateAsync(
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        // Vérifie que le numéro interne de commande n'existe pas déjà en base
        var numero = request.NumeroInterneCommande.Trim();
        if (await db.Commandes.AnyAsync(c => c.NumeroInterneCommande == numero, cancellationToken))
        {
            throw new InvalidOperationException($"Le numéro de commande '{numero}' existe déjà.");
        }

        // Construit les lignes (avec copie des libellés/prix produits) et calcule le montant total
        var (lignesEntites, totalCommande) = await BuildLignesAndTotalAsync(
            request.IDClient, request.Lignes, cancellationToken);

        // Création de l'entité Commande avec ses lignes attachées
        var commande = new Commande
        {
            NumeroInterneCommande = numero,
            Date = request.Date,
            Observations = request.Observations?.Trim(),
            IDClient = request.IDClient,
            Total = totalCommande,
            Lignes = lignesEntites
        };

        // EF Core insère automatiquement la commande ET toutes ses lignes en une seule transaction SQL
        db.Commandes.Add(commande);
        await db.SaveChangesAsync(cancellationToken);

        // Renvoie la fiche complète nouvellement créée
        return (await GetByIdAsync(commande.IDCommande, cancellationToken))!;
    }

    // GestionCommandes.Api/Features/Commandes/Services/CommandeService.cs (suite et fin)

    public async Task<bool> UpdateAsync(
        int id,
        UpdateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        // 1. Charge la commande existante AVEC ses anciennes lignes (.Include) pour pouvoir les remplacer
        var commande = await db.Commandes
            .Include(c => c.Lignes)
            .FirstOrDefaultAsync(c => c.IDCommande == id, cancellationToken);

        if (commande is null)
        {
            return false; // Indique au contrôleur de renvoyer 404 Not Found
        }

        // 2. Vérifie qu'aucune AUTRE commande (IDCommande != id) n'utilise déjà ce numéro interne
        var numero = request.NumeroInterneCommande.Trim();
        if (await db.Commandes.AnyAsync(c => c.NumeroInterneCommande == numero && c.IDCommande != id, cancellationToken))
        {
            throw new InvalidOperationException($"Le numéro de commande '{numero}' est déjà utilisé par une autre commande.");
        }

        // 3. Reconstruit les nouvelles lignes (copie des prix produits) et recalcule le nouveau total
        var (nouvellesLignes, totalCommande) = await BuildLignesAndTotalAsync(
            request.IDClient, request.Lignes, cancellationToken);

        // 4. Met à jour les informations de l'en-tête de commande
        commande.NumeroInterneCommande = numero;
        commande.Date = request.Date;
        commande.Observations = request.Observations?.Trim();
        commande.IDClient = request.IDClient;
        commande.Total = totalCommande;

        // 5. Supprime les anciennes lignes en base et attache les nouvelles
        db.LignesCommande.RemoveRange(commande.Lignes);
        commande.Lignes = nouvellesLignes;

        // 6. Enregistre toutes les modifications en une seule transaction SQL
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // 1. Recherche la commande en base
        var commande = await db.Commandes.FirstOrDefaultAsync(c => c.IDCommande == id, cancellationToken);
        if (commande is null)
        {
            return false; // Indique au contrôleur de renvoyer 404 Not Found
        }

        // 2. Supprime la commande (SQL Server supprime automatiquement ses lignes grâce au DeleteBehavior.Cascade)
        db.Commandes.Remove(commande);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    /// <summary>
    /// Méthode privée partagée entre CreateAsync et UpdateAsync :
    /// Vérifie le client, charge les produits, fige leur référence/libellé/prix et calcule tous les totaux.
    /// </summary>
    private async Task<(List<LigneCommande> Lignes, decimal Total)> BuildLignesAndTotalAsync(
        int clientId,
        IReadOnlyList<LigneCommandeRequest> lignesInput,
        CancellationToken cancellationToken)
    {
        // Règle métier 1 : Une commande doit contenir au moins 1 produit
        if (lignesInput.Count == 0)
        {
            throw new ArgumentException("Une commande doit contenir au moins une ligne.");
        }

        // Règle métier 2 : Le client doit exister en base de données
        if (!await db.Clients.AnyAsync(c => c.IDClient == clientId, cancellationToken))
        {
            throw new ArgumentException($"Le client {clientId} n'existe pas.");
        }

        // Charge en une seule requête SQL tous les produits demandés (sous forme de dictionnaire ID -> Produit)
        var produitIds = lignesInput.Select(l => l.ProduitId).Distinct().ToList();
        var produitsMap = await db.Produits
            .AsNoTracking()
            .Where(p => produitIds.Contains(p.IDProduit))
            .ToDictionaryAsync(p => p.IDProduit, cancellationToken);

        var lignesEntites = new List<LigneCommande>();
        decimal totalCommande = 0m;

        foreach (var item in lignesInput)
        {
            // Règle métier 3 : La quantité commandée doit être strictement positive
            if (item.Quantite <= 0)
            {
                throw new ArgumentException("La quantité d'une ligne doit être supérieure à 0.");
            }

            // Règle métier 4 : Le produit doit exister dans le catalogue
            if (!produitsMap.TryGetValue(item.ProduitId, out var produit))
            {
                throw new ArgumentException($"Le produit {item.ProduitId} est introuvable.");
            }

            // Calcul du sous-total de la ligne et ajout au total général de la commande
            var totalLigne = produit.Prix * item.Quantite;
            totalCommande += totalLigne;

            // Copie figée (snapshot) des infos du produit au moment de la commande :
            // Si le prix ou le nom du produit change demain dans le catalogue, cette commande gardera l'historique exact.
            lignesEntites.Add(new LigneCommande
            {
                ProduitId = produit.IDProduit,
                Reference = produit.Reference,
                Libelle = produit.Libelle,
                Quantite = item.Quantite,
                Prix = produit.Prix,
                Total = totalLigne
            });
        }

        return (lignesEntites, totalCommande);
    }

    /// <summary>
    /// Neutralise les caractères spéciaux SQL (%, _, [, \) dans les recherches texte.
    /// </summary>
    private static string EscapeLikePattern(string input)
    {
        return input
            .Replace("\\", "\\\\")
            .Replace("%", "\\%")
            .Replace("_", "\\_")
            .Replace("[", "\\[");
    }
}
