using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Shared;

namespace GestionCommandes.Api.Features.Commandes.Services;

public interface ICommandeService
{
    Task<PagedResponse<CommandeListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        int? clientId,
        CancellationToken cancellationToken = default);

    Task<CommandeDetailsResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    Task<CommandeDetailsResponse> CreateAsync(
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> UpdateAsync(
        int id,
        CreateCommandeRequest request,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default);
}
