// GestionCommandes.Api/Features/LignesCommande/DTOs/LigneCommandeDetailResponse.cs
namespace GestionCommandes.Api.Features.LignesCommande.DTOs;

/// <summary>
/// Représentation complète d'une ligne de commande renvoyée au frontend React.
/// </summary>
public record LigneCommandeDetailResponse(
    int IDLigneCommande,
    int IDCommande,
    int ProduitId,
    string Reference,   // Copie figée de la référence produit au moment de l'ajout
    string Libelle,     // Copie figée du libellé produit au moment de l'ajout
    int Quantite,
    decimal Prix,       // Copie figée du prix unitaire produit au moment de l'ajout
    decimal Total       // Sous-total calculé (Prix * Quantite)
);
