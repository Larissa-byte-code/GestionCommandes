// GestionCommandes.Api/Data/Configurations/ProduitConfiguration.cs
using GestionCommandes.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestionCommandes.Api.Data.Configurations;

public class ProduitConfiguration : IEntityTypeConfiguration<Produit>
{
    public void Configure(EntityTypeBuilder<Produit> builder)
    {
        builder.ToTable("Produits");

        builder.HasKey(p => p.IDProduit);
        builder.Property(p => p.IDProduit).ValueGeneratedOnAdd();

        builder.Property(p => p.Reference).IsRequired().HasMaxLength(50);
        builder.HasIndex(p => p.Reference).IsUnique();

        builder.Property(p => p.Libelle).IsRequired().HasMaxLength(200);
        builder.Property(p => p.Description).HasMaxLength(1000);
        builder.Property(p => p.Prix).HasColumnType("decimal(18,2)");
        builder.Property(p => p.Visuel).HasColumnType("varbinary(max)");
    }
}
