// GestionCommandes.Api/Features/Commandes/DTOs/CommandeResponse.cs
namespace GestionCommandes.Api.Features.Commandes.DTOs;

/// <summary>
/// Données allégées renvoyées pour afficher une commande dans un tableau/liste.
/// </summary>
public record CommandeListItemResponse(
    int IDCommande,
    string NumeroInterneCommande,
    DateOnly Date,
    decimal Total,
    int IDClient,
    string ClientNomComplet // Ex: "M. AUBERT Franck" (pratique pour l'affichage direct dans le tableau React)
);

/// <summary>
/// Détail d'une ligne de commande renvoyée au frontend (contient la copie figée du libellé et du prix).
/// </summary>
public record LigneCommandeResponse(
    int IDLigneCommande,
    int ProduitId,
    string Reference,
    string Libelle,
    int Quantite,
    decimal Prix,
    decimal Total
);

/// <summary>
/// Fiche complète d'une commande incluant son en-tête et toutes ses lignes de détail.
/// </summary>
public record CommandeDetailResponse(
    int IDCommande,
    string NumeroInterneCommande,
    DateOnly Date,
    decimal Total,
    string? Observations,
    int IDClient,
    string ClientNomComplet,
    IReadOnlyList<LigneCommandeResponse> Lignes
);
