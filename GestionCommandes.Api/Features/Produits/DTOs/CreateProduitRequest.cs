// GestionCommandes.Api/Features/Produits/DTOs/CreateProduitRequest.cs
namespace GestionCommandes.Api.Features.Produits.DTOs;

/// <summary>
/// Données envoyées par le frontend React lors de la création d'un nouveau produit (POST).
/// </summary>
public record CreateProduitRequest(
    string Reference,       // Code unique du produit (ex: "PROD-001")
    string Libelle,         // Nom du produit
    string? Description,    // Description détaillée (optionnelle)
    decimal Prix,           // Prix unitaire du produit
    string? VisuelBase64    // Image du produit encodée en texte Base64 (optionnelle)
);
