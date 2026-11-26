// GestionCommandes.Api/Shared/PagedResponse.cs
namespace GestionCommandes.Api.Shared;

public record PagedResponse<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages
);
