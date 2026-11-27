// GestionCommandes.Api/Features/Commandes/DTOs/UpdateCommandeRequest.cs
namespace GestionCommandes.Api.Features.Commandes.DTOs;

/// <summary>
/// Données envoyées par React pour modifier une commande existante et ses lignes (PUT).
/// </summary>
public record UpdateCommandeRequest(
    string NumeroInterneCommande,
    DateOnly Date,
    string? Observations,
    int IDClient,
    IReadOnlyList<LigneCommandeRequest> Lignes
);
