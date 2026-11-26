// GestionCommandes.Api/Features/Clients/Services/IClientService.cs
using GestionCommandes.Api.Features.Clients.DTOs;
using GestionCommandes.Api.Shared;

namespace GestionCommandes.Api.Features.Clients.Services;

public interface IClientService
{
    Task<PagedResponse<ClientListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        string? civilite,
        string? nom,
        string? prenom,
        string? email,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default);

    Task<ClientDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    Task<ClientDetailResponse> CreateAsync(
        CreateClientRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> UpdateAsync(
        int id,
        UpdateClientRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default);
}
