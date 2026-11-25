// GestionCommandes.Api/Data/Configurations/ClientConfiguration.cs
using GestionCommandes.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestionCommandes.Api.Data.Configurations;

public class ClientConfiguration : IEntityTypeConfiguration<Client>
{
    public void Configure(EntityTypeBuilder<Client> builder)
    {
        builder.ToTable("Clients");

        builder.HasKey(c => c.IDClient);
        builder.Property(c => c.IDClient).ValueGeneratedOnAdd();

        builder.Property(c => c.Civilite).IsRequired().HasMaxLength(10);
        builder.Property(c => c.Nom).IsRequired().HasMaxLength(100);
        builder.Property(c => c.Prenom).IsRequired().HasMaxLength(100);
        builder.Property(c => c.Adresse).HasMaxLength(255);
        builder.Property(c => c.CodePostal).HasMaxLength(20);
        builder.Property(c => c.Ville).HasMaxLength(100);
        builder.Property(c => c.Pays).HasMaxLength(100);
        builder.Property(c => c.Telephone).HasMaxLength(30);
        builder.Property(c => c.Email).IsRequired().HasMaxLength(255);
        builder.Property(c => c.Photo).HasColumnType("varbinary(max)");

        builder.HasIndex(c => c.Nom);
        builder.HasIndex(c => c.Email);
    }
}
