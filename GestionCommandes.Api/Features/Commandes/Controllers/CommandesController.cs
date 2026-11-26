// GestionCommandes.Api/Features/Commandes/Controllers/CommandesController.cs
using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Features.Commandes.Services;
using GestionCommandes.Api.Shared;
using Microsoft.AspNetCore.Mvc;

namespace GestionCommandes.Api.Features.Commandes.Controllers;

/// <summary>
/// Point d'entrée HTTP pour la gestion des Commandes (/api/commandes).
/// Rôle unique : recevoir les requêtes du frontend React, appeler le service métier et renvoyer le bon code HTTP.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class CommandesController(ICommandeService commandeService) : ControllerBase
{
    // 1. GET /api/commandes : Récupère la liste paginée des commandes (avec filtres et tri)
    [HttpGet]
    public async Task<ActionResult<PagedResponse<CommandeListItemResponse>>> GetAll(
        [FromQuery] int? page,          // Numéro de page (?page=1)
        [FromQuery] int? pageSize,      // Nombre de commandes par page (?pageSize=20)
        [FromQuery] string? search,     // Recherche par numéro de commande ou nom du client (?search=CMD)
        [FromQuery] int? clientId,      // Filtre pour voir uniquement les commandes d'un client précis (?clientId=1)
        [FromQuery] string? sortBy,     // Colonne de tri (?sortBy=date, numero ou total)
        [FromQuery] bool desc = true,   // Sens du tri (true par défaut : commandes les plus récentes en haut)
        CancellationToken cancellationToken = default)
    {
        var result = await commandeService.GetPagedAsync(
            page, pageSize, search, clientId, sortBy, desc, cancellationToken);

        return Ok(result); // Renvoie HTTP 200 OK avec le résultat paginé
    }

    // 2. GET /api/commandes/{id} : Récupère la fiche complète d'une commande avec toutes ses lignes d'articles
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CommandeDetailResponse>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var commande = await commandeService.GetByIdAsync(id, cancellationToken);
        if (commande is null)
        {
            return NotFound(new { Message = $"Commande {id} introuvable." }); // HTTP 404 Not Found
        }

        return Ok(commande); // HTTP 200 OK
    }

    // 3. POST /api/commandes : Crée une nouvelle commande et ses lignes
    [HttpPost]
    public async Task<ActionResult<CommandeDetailResponse>> Create(
        [FromBody] CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var created = await commandeService.CreateAsync(request, cancellationToken);
            // Renvoie HTTP 201 Created avec l'URL de la nouvelle commande et ses totaux calculés
            return CreatedAtAction(nameof(GetById), new { id = created.IDCommande }, created);
        }
        catch (ArgumentException ex)
        {
            // Erreur de saisie : client inexistant, produit inconnu, quantité <= 0 ou aucune ligne -> HTTP 400
            return BadRequest(new { Message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            // Conflit métier : le numéro interne de commande existe déjà -> HTTP 409 Conflict
            return Conflict(new { Message = ex.Message });
        }
    }

    // 4. PUT /api/commandes/{id} : Modifie une commande existante et met à jour ses lignes
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await commandeService.UpdateAsync(id, request, cancellationToken);
            if (!updated)
            {
                return NotFound(new { Message = $"Commande {id} introuvable." }); // HTTP 404 Not Found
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

    // 5. DELETE /api/commandes/{id} : Supprime une commande (ainsi que toutes ses lignes en cascade)
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken = default)
    {
        var deleted = await commandeService.DeleteAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new { Message = $"Commande {id} introuvable." }); // HTTP 404 Not Found
        }

        return NoContent(); // HTTP 204 No Content : suppression réussie
    }
}
