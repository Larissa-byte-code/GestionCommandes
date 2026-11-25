// GestionCommandes.Api/Features/Clients/Services/IClientService.cs
using GestionCommandes.Api.Features.Clients.DTOs;

namespace GestionCommandes.Api.Features.Clients.Services;

public interface IClientService
{
    Task<PagedResponse<ClientListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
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
