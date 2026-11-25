// GestionCommandes.Api/Entities/Client.cs
namespace GestionCommandes.Api.Entities;

public class Client
{
    public int IDClient { get; set; }
    public string Civilite { get; set; } = string.Empty;
    public string Nom { get; set; } = string.Empty;
    public string Prenom { get; set; } = string.Empty;
    public string? Adresse { get; set; }
    public string? CodePostal { get; set; }
    public string? Ville { get; set; }
    public string? Pays { get; set; }
    public string? Telephone { get; set; }
    public string Email { get; set; } = string.Empty;
    public byte[]? Photo { get; set; }

    public ICollection<Commande> Commandes { get; set; } = new List<Commande>();
}
