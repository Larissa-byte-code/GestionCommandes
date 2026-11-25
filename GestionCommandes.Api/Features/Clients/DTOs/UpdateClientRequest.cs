// GestionCommandes.Api/Features/Clients/DTOs/UpdateClientRequest.cs
namespace GestionCommandes.Api.Features.Clients.DTOs;

public record UpdateClientRequest(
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
