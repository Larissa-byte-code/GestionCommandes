// GestionCommandes.Api/Features/Produits/DTOs/ProduitResponse.cs
namespace GestionCommandes.Api.Features.Produits.DTOs;

/// <summary>
/// Données renvoyées pour afficher un produit dans un tableau/liste.
/// Note : Le visuel binaire (image) est volontairement exclu pour ne pas ralentir l'affichage de la liste.
/// </summary>
public record ProduitListItemResponse(
    int IDProduit,
    string Reference,
    string Libelle,
    string? Description,
    decimal Prix
);

/// <summary>
/// Données complètes renvoyées lorsqu'on ouvre la fiche d'un produit précis (inclut l'image en Base64).
/// </summary>
public record ProduitDetailResponse(
    int IDProduit,
    string Reference,
    string Libelle,
    string? Description,
    decimal Prix,
    string? VisuelBase64
);
