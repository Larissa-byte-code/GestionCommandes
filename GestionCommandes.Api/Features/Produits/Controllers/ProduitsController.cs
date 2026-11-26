// GestionCommandes.Api/Features/Produits/Controllers/ProduitsController.cs
using GestionCommandes.Api.Features.Produits.DTOs;
using GestionCommandes.Api.Features.Produits.Services;
using GestionCommandes.Api.Shared;
using Microsoft.AspNetCore.Mvc;

namespace GestionCommandes.Api.Features.Produits.Controllers;

/// <summary>
/// Point d'entrée HTTP pour la gestion des Produits (/api/produits).
/// Rôle unique : recevoir les requêtes web, déléguer au service et retourner le statut HTTP adapté.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ProduitsController(IProduitService produitService) : ControllerBase
{
    // 1. GET /api/produits : Récupère la liste paginée, filtrée et triée (sans l'image binaire)
    [HttpGet]
    public async Task<ActionResult<PagedResponse<ProduitListItemResponse>>> GetAll(
        [FromQuery] int? page,          // Numéro de page (?page=1)
        [FromQuery] int? pageSize,      // Taille de page (?pageSize=20)
        [FromQuery] string? search,     // Recherche globale (?search=clavier)
        [FromQuery] string? reference,  // Filtre colonne Référence (?reference=PROD)
        [FromQuery] string? libelle,    // Filtre colonne Libellé (?libelle=souris)
        [FromQuery] string? sortBy,     // Colonne de tri (?sortBy=prix)
        [FromQuery] bool desc = false,  // Sens du tri (?desc=true)
        CancellationToken cancellationToken = default)
    {
        var result = await produitService.GetPagedAsync(
            page, pageSize, search, reference, libelle, sortBy, desc, cancellationToken);

        return Ok(result); // Renvoie HTTP 200 OK avec le JSON paginé
    }

    // 2. GET /api/produits/{id} : Récupère la fiche complète d'un produit (avec son image Base64)
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProduitDetailResponse>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var produit = await produitService.GetByIdAsync(id, cancellationToken);
        if (produit is null)
        {
            return NotFound(new { Message = $"Produit {id} introuvable." }); // HTTP 404 Not Found
        }

        return Ok(produit); // HTTP 200 OK
    }

    // 3. POST /api/produits : Crée un nouveau produit
    [HttpPost]
    public async Task<ActionResult<ProduitDetailResponse>> Create(
        [FromBody] CreateProduitRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var created = await produitService.CreateAsync(request, cancellationToken);
            // Renvoie HTTP 201 Created avec l'URL du produit créé dans l'en-tête Location
            return CreatedAtAction(nameof(GetById), new { id = created.IDProduit }, created);
        }
        catch (ArgumentException ex)
        {
            // Données invalides (ex: prix négatif ou image Base64 mal formée) -> HTTP 400 Bad Request
            return BadRequest(new { Message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            // Conflit métier (ex: référence produit déjà existante) -> HTTP 409 Conflict
            return Conflict(new { Message = ex.Message });
        }
    }

    // 4. PUT /api/produits/{id} : Modifie un produit existant
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateProduitRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await produitService.UpdateAsync(id, request, cancellationToken);
            if (!updated)
            {
                return NotFound(new { Message = $"Produit {id} introuvable." }); // HTTP 404 Not Found
            }

            return NoContent(); // HTTP 204 No Content : mise à jour réussie sans corps de réponse
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message }); // HTTP 400 Bad Request
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { Message = ex.Message }); // HTTP 409 Conflict
        }
    }

    // 5. DELETE /api/produits/{id} : Supprime un produit
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var deleted = await produitService.DeleteAsync(id, cancellationToken);
            if (!deleted)
            {
                return NotFound(new { Message = $"Produit {id} introuvable." }); // HTTP 404 Not Found
            }

            return NoContent(); // HTTP 204 No Content : suppression réussie
        }
        catch (InvalidOperationException ex)
        {
            // Le produit est utilisé dans une commande -> HTTP 409 Conflict
            return Conflict(new { Message = ex.Message });
        }
    }
}
