using System.ComponentModel.DataAnnotations;

namespace GestionCommandes.Api.Features.Commandes.DTOs;

public sealed record CreateCommandeRequest(
    [property: Range(1, int.MaxValue)] int ClientId,
    [property: Required, MinLength(1)]
    IReadOnlyList<CreateLigneCommandeRequest> Lignes
);

public sealed record CreateLigneCommandeRequest(
    [property: Range(1, int.MaxValue)] int ProduitId,
    [property: Range(1, int.MaxValue)] int Quantite
);
