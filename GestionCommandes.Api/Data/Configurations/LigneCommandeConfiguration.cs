// GestionCommandes.Api/Data/Configurations/LigneCommandeConfiguration.cs
using GestionCommandes.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestionCommandes.Api.Data.Configurations;

public class LigneCommandeConfiguration : IEntityTypeConfiguration<LigneCommande>
{
    public void Configure(EntityTypeBuilder<LigneCommande> builder)
    {
        builder.ToTable("LignesCommande");

        builder.HasKey(l => l.IDLigneCommande);
        builder.Property(l => l.IDLigneCommande).ValueGeneratedOnAdd();

        builder.Property(l => l.Reference).IsRequired().HasMaxLength(50);
        builder.Property(l => l.Libelle).IsRequired().HasMaxLength(200);
        builder.Property(l => l.Quantite).IsRequired();
        builder.Property(l => l.Prix).HasColumnType("decimal(18,2)");
        builder.Property(l => l.Total).HasColumnType("decimal(18,2)");

        builder.HasOne(l => l.Commande)
            .WithMany(c => c.Lignes)
            .HasForeignKey(l => l.IDCommande)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(l => l.Produit)
            .WithMany(p => p.LignesCommande)
            .HasForeignKey(l => l.ProduitId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
