// GestionCommandes.Api/Features/Produits/DTOs/UpdateProduitRequest.cs
namespace GestionCommandes.Api.Features.Produits.DTOs;

/// <summary>
/// Données envoyées par le frontend React lors de la modification d'un produit existant (PUT).
/// </summary>
public record UpdateProduitRequest(
    string Reference,
    string Libelle,
    string? Description,
    decimal Prix,
    string? VisuelBase64
);
