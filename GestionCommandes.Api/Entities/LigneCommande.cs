// GestionCommandes.Api/Entities/LigneCommande.cs
namespace GestionCommandes.Api.Entities;

public class LigneCommande
{
    public int IDLigneCommande { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string Libelle { get; set; } = string.Empty;
    public int Quantite { get; set; }
    public decimal Prix { get; set; }
    public decimal Total { get; set; }

    public int IDCommande { get; set; }
    public Commande Commande { get; set; } = null!;

    public int ProduitId { get; set; }
    public Produit Produit { get; set; } = null!;
}
