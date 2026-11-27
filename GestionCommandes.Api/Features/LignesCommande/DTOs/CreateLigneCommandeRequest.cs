// GestionCommandes.Api/Features/LignesCommande/DTOs/CreateLigneCommandeRequest.cs
namespace GestionCommandes.Api.Features.LignesCommande.DTOs;

/// <summary>
/// Données envoyées par React pour ajouter une nouvelle ligne à une commande existante (POST).
/// </summary>
public record CreateLigneCommandeRequest(
    int IDCommande, // Identifiant de la commande à laquelle ajouter la ligne
    int ProduitId,  // Identifiant du produit choisi dans le catalogue
    int Quantite    // Quantité commandée (doit être > 0)
);
