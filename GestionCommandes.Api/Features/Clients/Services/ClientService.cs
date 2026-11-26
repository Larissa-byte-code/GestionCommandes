// GestionCommandes.Api/Features/Clients/Services/ClientService.cs
using GestionCommandes.Api.Data;
using GestionCommandes.Api.Entities;
using GestionCommandes.Api.Features.Clients.DTOs;
using GestionCommandes.Api.Shared;
using Microsoft.EntityFrameworkCore;

namespace GestionCommandes.Api.Features.Clients.Services;

public class ClientService(AppDbContext db) : IClientService
{
    public async Task<PagedResponse<ClientListItemResponse>> GetPagedAsync(
        int? page,
        int? pageSize,
        string? search,
        string? civilite,
        string? nom,
        string? prenom,
        string? email,
        string? sortBy,
        bool desc,
        CancellationToken cancellationToken = default)
    {
        var currentPage = page is null or < 1 ? 1 : page.Value;
        var currentSize = pageSize switch
        {
            null or < 1 => 20,
            > 50 => 50,
            _ => pageSize.Value
        };

        var query = db.Clients.AsNoTracking();

        // 1. Recherche globale (barre de recherche unique)
        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{EscapeLikePattern(search.Trim())}%";
            query = query.Where(c =>
                EF.Functions.Like(c.Nom, pattern, "\\") ||
                EF.Functions.Like(c.Prenom, pattern, "\\") ||
                EF.Functions.Like(c.Email, pattern, "\\"));
        }

        // 2. Filtres individuels par colonne (entonnoirs WinDev)
        if (!string.IsNullOrWhiteSpace(civilite))
        {
            var civiliteTrimmed = civilite.Trim();
            query = query.Where(c => c.Civilite == civiliteTrimmed);
        }

        if (!string.IsNullOrWhiteSpace(nom))
        {
            var pattern = $"%{EscapeLikePattern(nom.Trim())}%";
            query = query.Where(c => EF.Functions.Like(c.Nom, pattern, "\\"));
        }

        if (!string.IsNullOrWhiteSpace(prenom))
        {
            var pattern = $"%{EscapeLikePattern(prenom.Trim())}%";
            query = query.Where(c => EF.Functions.Like(c.Prenom, pattern, "\\"));
        }

        if (!string.IsNullOrWhiteSpace(email))
        {
            var pattern = $"%{EscapeLikePattern(email.Trim())}%";
            query = query.Where(c => EF.Functions.Like(c.Email, pattern, "\\"));
        }

        // 3. Tri dynamique et stable (incluant Civilité)
        query = (sortBy?.Trim().ToLowerInvariant(), desc) switch
        {
            ("civilite", false) => query.OrderBy(c => c.Civilite).ThenBy(c => c.Nom).ThenBy(c => c.IDClient),
            ("civilite", true)  => query.OrderByDescending(c => c.Civilite).ThenBy(c => c.Nom).ThenBy(c => c.IDClient),
            ("prenom", false)   => query.OrderBy(c => c.Prenom).ThenBy(c => c.IDClient),
            ("prenom", true)    => query.OrderByDescending(c => c.Prenom).ThenByDescending(c => c.IDClient),
            ("email", false)    => query.OrderBy(c => c.Email).ThenBy(c => c.IDClient),
            ("email", true)     => query.OrderByDescending(c => c.Email).ThenByDescending(c => c.IDClient),
            ("ville", false)    => query.OrderBy(c => c.Ville).ThenBy(c => c.IDClient),
            ("ville", true)     => query.OrderByDescending(c => c.Ville).ThenByDescending(c => c.IDClient),
            (_, true)           => query.OrderByDescending(c => c.Nom).ThenByDescending(c => c.IDClient),
            _                   => query.OrderBy(c => c.Nom).ThenBy(c => c.IDClient)
        };

        var totalCount = await query.CountAsync(cancellationToken);
        var totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)currentSize);

        var items = await query
            .Skip((currentPage - 1) * currentSize)
            .Take(currentSize)
            .Select(c => new ClientListItemResponse(
                c.IDClient,
                c.Civilite,
                c.Nom,
                c.Prenom,
                c.Adresse,
                c.CodePostal,
                c.Ville,
                c.Pays,
                c.Telephone,
                c.Email
            ))
            .ToListAsync(cancellationToken);

        return new PagedResponse<ClientListItemResponse>(
            items, currentPage, currentSize, totalCount, totalPages);
    }

    public async Task<ClientDetailResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var client = await db.Clients
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.IDClient == id, cancellationToken);

        if (client is null)
        {
            return null;
        }

        var photoBase64 = client.Photo is not null
            ? Convert.ToBase64String(client.Photo)
            : null;

        return new ClientDetailResponse(
            client.IDClient,
            client.Civilite,
            client.Nom,
            client.Prenom,
            client.Adresse,
            client.CodePostal,
            client.Ville,
            client.Pays,
            client.Telephone,
            client.Email,
            photoBase64
        );
    }

    public async Task<ClientDetailResponse> CreateAsync(
        CreateClientRequest request,
        CancellationToken cancellationToken = default)
    {
        var photoBytes = ParseBase64OrThrow(request.PhotoBase64);

        var client = new Client
        {
            Civilite = request.Civilite.Trim(),
            Nom = request.Nom.Trim(),
            Prenom = request.Prenom.Trim(),
            Adresse = request.Adresse?.Trim(),
            CodePostal = request.CodePostal?.Trim(),
            Ville = request.Ville?.Trim(),
            Pays = request.Pays?.Trim(),
            Telephone = request.Telephone?.Trim(),
            Email = request.Email.Trim(),
            Photo = photoBytes
        };

        db.Clients.Add(client);
        await db.SaveChangesAsync(cancellationToken);

        return new ClientDetailResponse(
            client.IDClient,
            client.Civilite,
            client.Nom,
            client.Prenom,
            client.Adresse,
            client.CodePostal,
            client.Ville,
            client.Pays,
            client.Telephone,
            client.Email,
            request.PhotoBase64
        );
    }

    public async Task<bool> UpdateAsync(
        int id,
        UpdateClientRequest request,
        CancellationToken cancellationToken = default)
    {
        var client = await db.Clients.FirstOrDefaultAsync(c => c.IDClient == id, cancellationToken);
        if (client is null)
        {
            return false;
        }

        var photoBytes = ParseBase64OrThrow(request.PhotoBase64);

        client.Civilite = request.Civilite.Trim();
        client.Nom = request.Nom.Trim();
        client.Prenom = request.Prenom.Trim();
        client.Adresse = request.Adresse?.Trim();
        client.CodePostal = request.CodePostal?.Trim();
        client.Ville = request.Ville?.Trim();
        client.Pays = request.Pays?.Trim();
        client.Telephone = request.Telephone?.Trim();
        client.Email = request.Email.Trim();
        client.Photo = photoBytes;

        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var client = await db.Clients.FirstOrDefaultAsync(c => c.IDClient == id, cancellationToken);
        if (client is null)
        {
            return false;
        }

        var hasCommandes = await db.Commandes.AnyAsync(c => c.IDClient == id, cancellationToken);
        if (hasCommandes)
        {
            throw new InvalidOperationException("Impossible de supprimer ce client car il possède des commandes associées.");
        }

        db.Clients.Remove(client);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static string EscapeLikePattern(string input)
    {
        return input
            .Replace("\\", "\\\\")
            .Replace("%", "\\%")
            .Replace("_", "\\_")
            .Replace("[", "\\[");
    }

    private static byte[]? ParseBase64OrThrow(string? base64String)
    {
        if (string.IsNullOrWhiteSpace(base64String))
        {
            return null;
        }

        var commaIndex = base64String.IndexOf(',');
        var cleanBase64 = commaIndex >= 0 ? base64String[(commaIndex + 1)..] : base64String;

        try
        {
            return Convert.FromBase64String(cleanBase64);
        }
        catch (FormatException)
        {
            throw new ArgumentException("Le format de la photo (Base64) est invalide.");
        }
    }
}
