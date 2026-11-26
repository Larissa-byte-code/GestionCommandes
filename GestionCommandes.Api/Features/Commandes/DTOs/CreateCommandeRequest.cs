// GestionCommandes.Api/Features/Commandes/DTOs/CreateCommandeRequest.cs
namespace GestionCommandes.Api.Features.Commandes.DTOs;

/// <summary>
/// Représente une ligne envoyée par React lors de la création ou modification d'une commande.
/// React n'envoie que l'ID du produit et la quantité : le serveur se charge de récupérer le prix et le libellé officiels.
/// </summary>
public record LigneCommandeRequest(
    int ProduitId,  // Identifiant du produit choisi
    int Quantite    // Quantité commandée (doit être > 0)
);

/// <summary>
/// Données envoyées par React pour créer une nouvelle commande (POST).
/// </summary>
public record CreateCommandeRequest(
    string NumeroInterneCommande,               // Numéro unique de la commande (ex: "CMD-2026-001")
    DateOnly Date,                              // Date de la commande au format "AAAA-MM-JJ"
    string? Observations,                       // Commentaire ou note de livraison (optionnel)
    int IDClient,                               // Identifiant du client qui passe la commande
    IReadOnlyList<LigneCommandeRequest> Lignes  // Liste des produits commandés
);
