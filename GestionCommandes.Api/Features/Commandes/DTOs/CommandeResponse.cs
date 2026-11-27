namespace GestionCommandes.Api.Features.Commandes.DTOs;

public sealed record CommandeClientResponse(
    int Id,
    string Civilite,
    string Nom,
    string Prenom,
    string? Adresse,
    string? CodePostal,
    string? Ville,
    string? Pays,
    string? Telephone,
    string Email,
    string? PhotoBase64
);

public sealed record CommandeListItemResponse(
    int Id,
    string Numero,
    int ClientId,
    CommandeClientResponse Client,
    DateOnly DateCommande,
    string? Statut,
    decimal Total
);

public sealed record CommandeLigneResponse(
    int ProduitId,
    string? ReferenceProduit,
    string LibelleProduit,
    int Quantite,
    decimal PrixUnitaire,
    decimal SousTotal
);

public sealed record CommandeDetailsResponse(
    int Id,
    string Numero,
    int ClientId,
    CommandeClientResponse Client,
    DateOnly DateCommande,
    string? Statut,
    decimal Total,
    IReadOnlyList<CommandeLigneResponse> Lignes
);
