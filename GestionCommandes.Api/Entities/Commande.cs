// GestionCommandes.Api/Entities/Commande.cs
namespace GestionCommandes.Api.Entities;

public class Commande
{
    public int IDCommande { get; set; }
    public string NumeroInterneCommande { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public decimal Total { get; set; }
    public string? Observations { get; set; }

    public int IDClient { get; set; }
    public Client Client { get; set; } = null!;

    public ICollection<LigneCommande> Lignes { get; set; } = new List<LigneCommande>();
}
