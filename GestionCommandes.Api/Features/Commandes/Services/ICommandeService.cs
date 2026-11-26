// GestionCommandes.Api/Features/Commandes/Services/ICommandeService.cs
using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Shared;

namespace GestionCommandes.Api.Features.Commandes.Services;

/// <summary>
/// Contrat définissant les opérations métier disponibles pour les Commandes.
/// </summary>
public interface ICommandeService
{
    // Liste paginée avec recherche globale, filtre par client et tri
    Task<PagedResponse<CommandeListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        int? clientId,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default);

    // Récupère une commande et toutes ses lignes par son ID
    Task<CommandeDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    // Crée une nouvelle commande, fige les prix produits et calcule les totaux
    Task<CommandeDetailResponse> CreateAsync(
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default);

    // Met à jour une commande et remplace ses lignes
    Task<bool> UpdateAsync(
        int id,
        UpdateCommandeRequest request,
        CancellationToken cancellationToken = default);

    // Supprime une commande (ainsi que ses lignes en cascade)
    Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default);
}
