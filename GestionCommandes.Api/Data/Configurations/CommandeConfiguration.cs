// GestionCommandes.Api/Data/Configurations/CommandeConfiguration.cs
using GestionCommandes.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestionCommandes.Api.Data.Configurations;

public class CommandeConfiguration : IEntityTypeConfiguration<Commande>
{
    public void Configure(EntityTypeBuilder<Commande> builder)
    {
        builder.ToTable("Commandes");

        builder.HasKey(c => c.IDCommande);
        builder.Property(c => c.IDCommande).ValueGeneratedOnAdd();

        builder.Property(c => c.NumeroInterneCommande).IsRequired().HasMaxLength(50);
        builder.HasIndex(c => c.NumeroInterneCommande).IsUnique();

        builder.Property(c => c.Date).IsRequired();
        builder.Property(c => c.Total).HasColumnType("decimal(18,2)");
        builder.Property(c => c.Observations).HasMaxLength(1000);

        builder.HasOne(c => c.Client)
            .WithMany(cl => cl.Commandes)
            .HasForeignKey(c => c.IDClient)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
