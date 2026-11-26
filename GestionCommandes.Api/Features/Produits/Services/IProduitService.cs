// GestionCommandes.Api/Features/Produits/Services/IProduitService.cs
using GestionCommandes.Api.Features.Produits.DTOs;
using GestionCommandes.Api.Shared;

namespace GestionCommandes.Api.Features.Produits.Services;

/// <summary>
/// Contrat définissant toutes les opérations métier disponibles pour les Produits.
/// Le contrôleur dépend de cette interface et non directement de la base de données.
/// </summary>
public interface IProduitService
{
    // Récupère la liste paginée avec recherche globale, filtres par colonne et tri
    Task<PagedResponse<ProduitListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        string? reference,
        string? libelle,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default);

    // Récupère un seul produit par son identifiant (renvoie null s'il n'existe pas)
    Task<ProduitDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    // Crée un nouveau produit en base de données
    Task<ProduitDetailResponse> CreateAsync(
        CreateProduitRequest request,
        CancellationToken cancellationToken = default);

    // Modifie un produit existant (renvoie false si l'ID n'existe pas)
    Task<bool> UpdateAsync(
        int id,
        UpdateProduitRequest request,
        CancellationToken cancellationToken = default);

    // Supprime un produit (renvoie false si l'ID n'existe pas)
    Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default);
}
