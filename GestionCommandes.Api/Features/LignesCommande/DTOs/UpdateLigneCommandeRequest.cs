// GestionCommandes.Api/Features/LignesCommande/DTOs/UpdateLigneCommandeRequest.cs
namespace GestionCommandes.Api.Features.LignesCommande.DTOs;

/// <summary>
/// Données envoyées par React pour modifier une ligne de commande existante (PUT).
/// Permet de changer la quantité (et éventuellement le produit) d'une ligne précise.
/// </summary>
public record UpdateLigneCommandeRequest(
    int ProduitId,  // Produit sélectionné
    int Quantite    // Nouvelle quantité (doit être > 0)
);
