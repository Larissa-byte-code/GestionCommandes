// GestionCommandes.Api/Program.cs
using GestionCommandes.Api.Data;
using GestionCommandes.Api.Features.Clients.Services;
using GestionCommandes.Api.Features.Produits.Services;
using GestionCommandes.Api.Features.Commandes.Services;
using GestionCommandes.Api.Features.LignesCommande.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Enregistrement des contrôleurs et de l'injection de dépendances des services
builder.Services.AddControllers();
builder.Services.AddScoped<IClientService, ClientService>();
builder.Services.AddScoped<IProduitService, ProduitService>();
builder.Services.AddScoped<ICommandeService, CommandeService>();
builder.Services.AddScoped<ILigneCommandeService, LigneCommandeService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactDev", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseCors("ReactDev");
}

app.UseHttpsRedirection();

// Mappage automatique des routes définies par [ApiController]
app.MapControllers();

app.Run();
