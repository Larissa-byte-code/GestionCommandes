using GestionCommandes.Api.Features.Commandes.DTOs;
using GestionCommandes.Api.Features.Commandes.Services;
using GestionCommandes.Api.Shared;
using Microsoft.AspNetCore.Mvc;

namespace GestionCommandes.Api.Features.Commandes.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CommandesController(ICommandeService commandeService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResponse<CommandeListItemResponse>>> GetAll(
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] int? clientId,
        CancellationToken cancellationToken = default)
    {
        var commandes = await commandeService.GetPagedAsync(
            page,
            pageSize,
            clientId,
            cancellationToken
        );

        return Ok(commandes);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CommandeDetailsResponse>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var commande = await commandeService.GetByIdAsync(id, cancellationToken);
        if (commande is null)
        {
            return NotFound(new { Message = $"Commande {id} introuvable." });
        }

        return Ok(commande);
    }

    [HttpPost]
    public async Task<ActionResult<CommandeDetailsResponse>> Create(
        [FromBody] CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var commande = await commandeService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(
                nameof(GetById),
                new { id = commande.Id },
                commande
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] CreateCommandeRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await commandeService.UpdateAsync(id, request, cancellationToken);
            if (!updated)
            {
                return NotFound(new { Message = $"Commande {id} introuvable." });
            }

            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken = default)
    {
        var deleted = await commandeService.DeleteAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new { Message = $"Commande {id} introuvable." });
        }

        return NoContent();
    }
}
