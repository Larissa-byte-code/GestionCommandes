// GestionCommandes.Api/Features/LignesCommande/Services/ILigneCommandeService.cs
using GestionCommandes.Api.Features.LignesCommande.DTOs;

namespace GestionCommandes.Api.Features.LignesCommande.Services;

/// <summary>
/// Contrat définissant les opérations unitaires sur les lignes de commande.
/// Chaque modification met automatiquement à jour le montant Total de la commande parente.
/// </summary>
public interface ILigneCommandeService
{
    // Récupère toutes les lignes d'une commande spécifique
    Task<IReadOnlyList<LigneCommandeDetailResponse>> GetByCommandeIdAsync(
        int commandeId,
        CancellationToken cancellationToken = default);

    // Récupère une seule ligne par son identifiant
    Task<LigneCommandeDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    // Ajoute une ligne à une commande et recalcule le total de la commande
    Task<LigneCommandeDetailResponse> CreateAsync(
        CreateLigneCommandeRequest request,
        CancellationToken cancellationToken = default);

    // Modifie une ligne existante et recalcule le total de la commande
    Task<bool> UpdateAsync(
        int id,
        UpdateLigneCommandeRequest request,
        CancellationToken cancellationToken = default);

    // Supprime une ligne (interdit de supprimer la dernière ligne d'une commande) et recalcule le total
    Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default);
}
