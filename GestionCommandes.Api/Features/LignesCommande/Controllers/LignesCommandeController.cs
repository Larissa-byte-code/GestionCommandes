// GestionCommandes.Api/Features/LignesCommande/Controllers/LignesCommandeController.cs
using GestionCommandes.Api.Features.LignesCommande.DTOs;
using GestionCommandes.Api.Features.LignesCommande.Services;
using Microsoft.AspNetCore.Mvc;

namespace GestionCommandes.Api.Features.LignesCommande.Controllers;

/// <summary>
/// Point d'entrée HTTP pour manipuler les lignes de commande individuellement (/api/lignescommande).
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class LignesCommandeController(ILigneCommandeService ligneCommandeService) : ControllerBase
{
    // 1. GET /api/lignescommande?commandeId=1 : Récupère toutes les lignes d'une commande
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<LigneCommandeDetailResponse>>> GetByCommande(
        [FromQuery] int commandeId,
        CancellationToken cancellationToken = default)
    {
        if (commandeId <= 0)
        {
            return BadRequest(new { Message = "Le paramètre 'commandeId' est obligatoire et doit être supérieur à 0." });
        }

        var lignes = await ligneCommandeService.GetByCommandeIdAsync(commandeId, cancellationToken);
        return Ok(lignes); // HTTP 200 OK
    }

    // 2. GET /api/lignescommande/{id} : Récupère une ligne précise
    [HttpGet("{id:int}")]
    public async Task<ActionResult<LigneCommandeDetailResponse>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var ligne = await ligneCommandeService.GetByIdAsync(id, cancellationToken);
        if (ligne is null)
        {
            return NotFound(new { Message = $"Ligne de commande {id} introuvable." }); // HTTP 404 Not Found
        }

        return Ok(ligne); // HTTP 200 OK
    }

    // 3. POST /api/lignescommande : Ajoute une nouvelle ligne à une commande existante
    [HttpPost]
    public async Task<ActionResult<LigneCommandeDetailResponse>> Create(
        [FromBody] CreateLigneCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var created = await ligneCommandeService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.IDLigneCommande }, created); // HTTP 201 Created
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message }); // HTTP 400 Bad Request
        }
    }

    // 4. PUT /api/lignescommande/{id} : Modifie la quantité ou le produit d'une ligne existante
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateLigneCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await ligneCommandeService.UpdateAsync(id, request, cancellationToken);
            if (!updated)
            {
                return NotFound(new { Message = $"Ligne de commande {id} introuvable." }); // HTTP 404 Not Found
            }

            return NoContent(); // HTTP 204 No Content
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message }); // HTTP 400 Bad Request
        }
    }

    // 5. DELETE /api/lignescommande/{id} : Supprime une ligne d'une commande
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var deleted = await ligneCommandeService.DeleteAsync(id, cancellationToken);
            if (!deleted)
            {
                return NotFound(new { Message = $"Ligne de commande {id} introuvable." }); // HTTP 404 Not Found
            }

            return NoContent(); // HTTP 204 No Content
        }
        catch (InvalidOperationException ex)
        {
            // Tentative de suppression de la dernière ligne d'une commande -> HTTP 409 Conflict
            return Conflict(new { Message = ex.Message });
        }
    }
}
