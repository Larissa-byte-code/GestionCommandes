// GestionCommandes.Api/Entities/Produit.cs
namespace GestionCommandes.Api.Entities;

public class Produit
{
    public int IDProduit { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string Libelle { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Prix { get; set; }
    public byte[]? Visuel { get; set; }

    public ICollection<LigneCommande> LignesCommande { get; set; } = new List<LigneCommande>();
}
