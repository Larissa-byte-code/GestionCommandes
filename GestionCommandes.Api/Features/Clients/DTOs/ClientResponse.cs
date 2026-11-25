// GestionCommandes.Api/Features/Clients/DTOs/ClientResponse.cs
namespace GestionCommandes.Api.Features.Clients.DTOs;

public record ClientListItemResponse(
    int IDClient,
    string Civilite,
    string Nom,
    string Prenom,
    string? Adresse,
    string? CodePostal,
    string? Ville,
    string? Pays,
    string? Telephone,
    string Email
);

public record ClientDetailResponse(
    int IDClient,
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

public record PagedResponse<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages
);
