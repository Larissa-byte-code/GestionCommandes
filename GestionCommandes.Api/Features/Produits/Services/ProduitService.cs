// GestionCommandes.Api/Features/Produits/Services/ProduitService.cs
using GestionCommandes.Api.Data;
using GestionCommandes.Api.Entities;
using GestionCommandes.Api.Features.Produits.DTOs;
using GestionCommandes.Api.Shared;
using Microsoft.EntityFrameworkCore;

namespace GestionCommandes.Api.Features.Produits.Services;

/// <summary>
/// Contient toute la logique métier et les requêtes Entity Framework pour les Produits.
/// </summary>
public class ProduitService(AppDbContext db) : IProduitService
{
    public async Task<PagedResponse<ProduitListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        string? reference,
        string? libelle,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default)
    {
        // 1. Sécurisation des paramètres de pagination :
        // Si page <= 0 ou null, on force à 1. Si pageSize > 50, on limite à 50 pour protéger le serveur.
        var currentPage = page is null or < 1 ? 1 : page.Value;
        var currentSize = pageSize switch
        {
            null or < 1 => 20,
            > 50 => 50,
            _ => pageSize.Value
        };

        // 2. Démarre la requête en lecture seule (AsNoTracking accélère la lecture car EF Core ne surveille pas les changements)
        var query = db.Produits.AsNoTracking();

        // 3. Recherche globale (cherche le texte dans la Référence OU dans le Libellé)
        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{EscapeLikePattern(search.Trim())}%";
            query = query.Where(p =>
                EF.Functions.Like(p.Reference, pattern, "\\") ||
                EF.Functions.Like(p.Libelle, pattern, "\\"));
        }

        // 4. Filtres individuels par colonne (pour reproduire les entonnoirs de filtre WinDev)
        if (!string.IsNullOrWhiteSpace(reference))
        {
            var pattern = $"%{EscapeLikePattern(reference.Trim())}%";
            query = query.Where(p => EF.Functions.Like(p.Reference, pattern, "\\"));
        }

        if (!string.IsNullOrWhiteSpace(libelle))
        {
            var pattern = $"%{EscapeLikePattern(libelle.Trim())}%";
            query = query.Where(p => EF.Functions.Like(p.Libelle, pattern, "\\"));
        }

        // 5. Tri dynamique selon la colonne choisie (le ThenBy sur IDProduit garantit un ordre stable entre les pages)
        query = (sortBy?.Trim().ToLowerInvariant(), desc) switch
        {
            ("reference", false) => query.OrderBy(p => p.Reference).ThenBy(p => p.IDProduit),
            ("reference", true)  => query.OrderByDescending(p => p.Reference).ThenByDescending(p => p.IDProduit),
            ("prix", false)      => query.OrderBy(p => p.Prix).ThenBy(p => p.IDProduit),
            ("prix", true)       => query.OrderByDescending(p => p.Prix).ThenByDescending(p => p.IDProduit),
            (_, true)            => query.OrderByDescending(p => p.Libelle).ThenByDescending(p => p.IDProduit),
            _                    => query.OrderBy(p => p.Libelle).ThenBy(p => p.IDProduit) // Tri par défaut : Libellé croissant
        };

        // 6. Calcul du nombre total de produits trouvés et du nombre total de pages
        var totalCount = await query.CountAsync(cancellationToken);
        var totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)currentSize);

        // 7. Récupération de la page demandée et transformation directe en DTO (SQL ne lit pas la colonne Visuel)
        var items = await query
            .Skip((currentPage - 1) * currentSize)
            .Take(currentSize)
            .Select(p => new ProduitListItemResponse(
                p.IDProduit,
                p.Reference,
                p.Libelle,
                p.Description,
                p.Prix
            ))
            .ToListAsync(cancellationToken);

        return new PagedResponse<ProduitListItemResponse>(
            items, currentPage, currentSize, totalCount, totalPages);
    }

    public async Task<ProduitDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // Recherche le produit par son ID en lecture seule
        var produit = await db.Produits
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.IDProduit == id, cancellationToken);

        if (produit is null)
        {
            return null;
        }

        // Convertit les octets SQL (byte[]) en texte Base64 lisible par une balise <img> en React
        var visuelBase64 = produit.Visuel is not null
            ? Convert.ToBase64String(produit.Visuel)
            : null;

        return new ProduitDetailResponse(
            produit.IDProduit,
            produit.Reference,
            produit.Libelle,
            produit.Description,
            produit.Prix,
            visuelBase64
        );
    }

    public async Task<ProduitDetailResponse> CreateAsync(
        CreateProduitRequest request,
        CancellationToken cancellationToken = default)
    {
        // Règle métier 1 : Un prix ne peut pas être négatif
        if (request.Prix < 0)
        {
            throw new ArgumentException("Le prix du produit ne peut pas être négatif.");
        }

        // Règle métier 2 : La référence produit doit être unique en base de données
        var reference = request.Reference.Trim();
        var refExists = await db.Produits.AnyAsync(p => p.Reference == reference, cancellationToken);
        if (refExists)
        {
            throw new InvalidOperationException($"La référence produit '{reference}' existe déjà.");
        }

        // Convertit l'image Base64 en tableau d'octets (byte[]) pour SQL Server
        var visuelBytes = ParseBase64OrThrow(request.VisuelBase64);

        // Création de l'entité base de données
        var produit = new Produit
        {
            Reference = reference,
            Libelle = request.Libelle.Trim(),
            Description = request.Description?.Trim(),
            Prix = request.Prix,
            Visuel = visuelBytes
        };

        // Enregistrement dans SQL Server
        db.Produits.Add(produit);
        await db.SaveChangesAsync(cancellationToken);

        // Retourne la fiche créée avec l'ID généré automatiquement
        return new ProduitDetailResponse(
            produit.IDProduit,
            produit.Reference,
            produit.Libelle,
            produit.Description,
            produit.Prix,
            request.VisuelBase64
        );
    }

    public async Task<bool> UpdateAsync(
        int id,
        UpdateProduitRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Prix < 0)
        {
            throw new ArgumentException("Le prix du produit ne peut pas être négatif.");
        }

        // Charge le produit AVEC suivi des modifications (pas de AsNoTracking ici)
        var produit = await db.Produits.FirstOrDefaultAsync(p => p.IDProduit == id, cancellationToken);
        if (produit is null)
        {
            return false; // Indique au contrôleur de renvoyer 404 Not Found
        }

        // Vérifie qu'un AUTRE produit (IDProduit != id) n'utilise pas déjà cette référence
        var reference = request.Reference.Trim();
        var refExists = await db.Produits.AnyAsync(p => p.Reference == reference && p.IDProduit != id, cancellationToken);
        if (refExists)
        {
            throw new InvalidOperationException($"La référence produit '{reference}' est déjà utilisée par un autre produit.");
        }

        var visuelBytes = ParseBase64OrThrow(request.VisuelBase64);

        // Met à jour les champs de l'entité
        produit.Reference = reference;
        produit.Libelle = request.Libelle.Trim();
        produit.Description = request.Description?.Trim();
        produit.Prix = request.Prix;
        produit.Visuel = visuelBytes;

        // Sauvegarde les changements en base
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

   // GestionCommandes.Api/Features/Produits/Services/ProduitService.cs (suite et fin)

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // 1. Recherche le produit en base de données
        var produit = await db.Produits.FirstOrDefaultAsync(p => p.IDProduit == id, cancellationToken);
        if (produit is null)
        {
            return false; // Indique au contrôleur de renvoyer 404 Not Found
        }

        // 2. Règle métier : Interdit la suppression si le produit est déjà utilisé dans une commande
        // (Protège l'historique des ventes et évite une erreur SQL Server sur la clé étrangère)
        var isUsed = await db.LignesCommande.AnyAsync(l => l.ProduitId == id, cancellationToken);
        if (isUsed)
        {
            throw new InvalidOperationException("Impossible de supprimer ce produit car il figure dans des commandes.");
        }

        // 3. Supprime le produit de la base de données
        db.Produits.Remove(produit);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    /// <summary>
    /// Neutralise les caractères jokers SQL (%, _, [, \) pour éviter les recherches faussées.
    /// </summary>
    private static string EscapeLikePattern(string input)
    {
        return input
            .Replace("\\", "\\\\") // Échappe d'abord l'antislash lui-même
            .Replace("%", "\\%")   // Échappe le symbole % (joker multi-caractères)
            .Replace("_", "\\_")   // Échappe le tiret bas _ (joker 1 caractère)
            .Replace("[", "\\[");  // Échappe le crochet [ (plage de caractères)
    }

    /// <summary>
    /// Nettoie et décode une chaîne Base64 en tableau d'octets (byte[]).
    /// Lève une ArgumentException si le texte reçu n'est pas une image Base64 valide.
    /// </summary>
    private static byte[]? ParseBase64OrThrow(string? base64String)
    {
        if (string.IsNullOrWhiteSpace(base64String))
        {
            return null; // Pas d'image fournie, c'est autorisé
        }

        // Si le navigateur envoie "data:image/png;base64,iVBOR...", on garde uniquement ce qui suit la virgule
        var commaIndex = base64String.IndexOf(',');
        var cleanBase64 = commaIndex >= 0 ? base64String[(commaIndex + 1)..] : base64String;

        try
        {
            return Convert.FromBase64String(cleanBase64);
        }
        catch (FormatException)
        {
            throw new ArgumentException("Le format du visuel (Base64) est invalide.");
        }
    }
}
