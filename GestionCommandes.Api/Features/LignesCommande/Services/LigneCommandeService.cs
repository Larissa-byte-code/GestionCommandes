// GestionCommandes.Api/Features/LignesCommande/Services/LigneCommandeService.cs
using GestionCommandes.Api.Data;
using GestionCommandes.Api.Entities;
using GestionCommandes.Api.Features.LignesCommande.DTOs;
using Microsoft.EntityFrameworkCore;

namespace GestionCommandes.Api.Features.LignesCommande.Services;

/// <summary>
/// Gère les opérations individuelles sur les lignes de commande tout en maintenant
/// la cohérence financière du Total de la commande parente.
/// </summary>
public class LigneCommandeService(AppDbContext db) : ILigneCommandeService
{
    public async Task<IReadOnlyList<LigneCommandeDetailResponse>> GetByCommandeIdAsync(
        int commandeId,
        CancellationToken cancellationToken = default)
    {
        // Récupère toutes les lignes associées à une commande donnée, triées par ordre de création
        return await db.LignesCommande
            .AsNoTracking()
            .Where(l => l.IDCommande == commandeId)
            .OrderBy(l => l.IDLigneCommande)
            .Select(l => new LigneCommandeDetailResponse(
                l.IDLigneCommande,
                l.IDCommande,
                l.ProduitId,
                l.Reference,
                l.Libelle,
                l.Quantite,
                l.Prix,
                l.Total
            ))
            .ToListAsync(cancellationToken);
    }

    public async Task<LigneCommandeDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // Recherche une ligne précise par sa clé primaire
        return await db.LignesCommande
            .AsNoTracking()
            .Where(l => l.IDLigneCommande == id)
            .Select(l => new LigneCommandeDetailResponse(
                l.IDLigneCommande,
                l.IDCommande,
                l.ProduitId,
                l.Reference,
                l.Libelle,
                l.Quantite,
                l.Prix,
                l.Total
            ))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<LigneCommandeDetailResponse> CreateAsync(
        CreateLigneCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        // 1. Validation de la quantité
        if (request.Quantite <= 0)
        {
            throw new ArgumentException("La quantité doit être supérieure à 0.");
        }

        // 2. Vérifie que la commande parente existe (avec suivi EF Core pour mettre à jour son Total)
        var commande = await db.Commandes
            .FirstOrDefaultAsync(c => c.IDCommande == request.IDCommande, cancellationToken);

        if (commande is null)
        {
            throw new ArgumentException($"La commande {request.IDCommande} n'existe pas.");
        }

        // 3. Récupère le produit dans le catalogue pour figer sa référence, son libellé et son prix
        var produit = await db.Produits
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.IDProduit == request.ProduitId, cancellationToken);

        if (produit is null)
        {
            throw new ArgumentException($"Le produit {request.ProduitId} est introuvable.");
        }

        // 4. Création de la nouvelle ligne avec copie figée des infos produit
        var totalLigne = produit.Prix * request.Quantite;
        var ligne = new LigneCommande
        {
            IDCommande = commande.IDCommande,
            ProduitId = produit.IDProduit,
            Reference = produit.Reference,
            Libelle = produit.Libelle,
            Quantite = request.Quantite,
            Prix = produit.Prix,
            Total = totalLigne
        };

        db.LignesCommande.Add(ligne);

        // 5. Enregistre la ligne puis recalcule le Total global de la commande parente
        await db.SaveChangesAsync(cancellationToken);
        await RecalculateCommandeTotalAsync(commande, cancellationToken);

        return new LigneCommandeDetailResponse(
            ligne.IDLigneCommande,
            ligne.IDCommande,
            ligne.ProduitId,
            ligne.Reference,
            ligne.Libelle,
            ligne.Quantite,
            ligne.Prix,
            ligne.Total
        );
    }

    public async Task<bool> UpdateAsync(
        int id,
        UpdateLigneCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Quantite <= 0)
        {
            throw new ArgumentException("La quantité doit être supérieure à 0.");
        }

        // 1. Charge la ligne existante ET sa commande parente (.Include)
        var ligne = await db.LignesCommande
            .Include(l => l.Commande)
            .FirstOrDefaultAsync(l => l.IDLigneCommande == id, cancellationToken);

        if (ligne is null)
        {
            return false; // Indique au contrôleur de renvoyer 404 Not Found
        }

        // 2. Si l'utilisateur a changé de produit sur la ligne, on charge le nouveau produit
        if (ligne.ProduitId != request.ProduitId)
        {
            var nouveauProduit = await db.Produits
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.IDProduit == request.ProduitId, cancellationToken);

            if (nouveauProduit is null)
            {
                throw new ArgumentException($"Le produit {request.ProduitId} est introuvable.");
            }

            ligne.ProduitId = nouveauProduit.IDProduit;
            ligne.Reference = nouveauProduit.Reference;
            ligne.Libelle = nouveauProduit.Libelle;
            ligne.Prix = nouveauProduit.Prix;
        }

        // 3. Met à jour la quantité et recalcule le sous-total de la ligne
        ligne.Quantite = request.Quantite;
        ligne.Total = ligne.Prix * request.Quantite;

        // 4. Sauvegarde la ligne puis met à jour le Total de la commande parente
        await db.SaveChangesAsync(cancellationToken);
        await RecalculateCommandeTotalAsync(ligne.Commande, cancellationToken);

        return true;
    }

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        // 1. Charge la ligne et sa commande parente
        var ligne = await db.LignesCommande
            .Include(l => l.Commande)
            .FirstOrDefaultAsync(l => l.IDLigneCommande == id, cancellationToken);

        if (ligne is null)
        {
            return false;
        }

        // 2. Règle métier : Empêche de vider complètement une commande (elle doit garder au moins 1 ligne)
        var nbLignesRestantes = await db.LignesCommande
            .CountAsync(l => l.IDCommande == ligne.IDCommande, cancellationToken);

        if (nbLignesRestantes <= 1)
        {
            throw new InvalidOperationException(
                "Impossible de supprimer la dernière ligne d'une commande. Supprimez directement la commande.");
        }

        var commandeParente = ligne.Commande;

        // 3. Supprime la ligne puis recalcule le Total de la commande parente
        db.LignesCommande.Remove(ligne);
        await db.SaveChangesAsync(cancellationToken);
        await RecalculateCommandeTotalAsync(commandeParente, cancellationToken);

        return true;
    }

    /// <summary>
    /// Recalcule automatiquement la somme de toutes les lignes d'une commande
    /// et met à jour le champ Total dans la table Commandes.
    /// </summary>
    private async Task RecalculateCommandeTotalAsync(
        Commande commande,
        CancellationToken cancellationToken)
    {
        commande.Total = await db.LignesCommande
            .Where(l => l.IDCommande == commande.IDCommande)
            .SumAsync(l => l.Total, cancellationToken);

        await db.SaveChangesAsync(cancellationToken);
    }
}
