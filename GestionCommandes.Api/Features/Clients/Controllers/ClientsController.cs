// GestionCommandes.Api/Features/Clients/Controllers/ClientsController.cs
using GestionCommandes.Api.Features.Clients.DTOs;
using GestionCommandes.Api.Features.Clients.Services;
using GestionCommandes.Api.Shared;
using Microsoft.AspNetCore.Mvc;

namespace GestionCommandes.Api.Features.Clients.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientsController(IClientService clientService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResponse<ClientListItemResponse>>> GetAll(
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] string? search,
        [FromQuery] string? civilite,
        [FromQuery] string? nom,
        [FromQuery] string? prenom,
        [FromQuery] string? email,
        [FromQuery] string? sortBy,
        [FromQuery] bool desc = false,
        CancellationToken cancellationToken = default)
    {
        var result = await clientService.GetPagedAsync(
            page, pageSize, search, civilite, nom, prenom, email, sortBy, desc, cancellationToken);

        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ClientDetailResponse>> GetById(
        int id,
        CancellationToken cancellationToken = default)
    {
        var client = await clientService.GetByIdAsync(id, cancellationToken);
        if (client is null)
        {
            return NotFound(new { Message = $"Client {id} introuvable." });
        }

        return Ok(client);
    }

    [HttpPost]
    public async Task<ActionResult<ClientDetailResponse>> Create(
        [FromBody] CreateClientRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var created = await clientService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.IDClient }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateClientRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await clientService.UpdateAsync(id, request, cancellationToken);
            if (!updated)
            {
                return NotFound(new { Message = $"Client {id} introuvable." });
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
        try
        {
            var deleted = await clientService.DeleteAsync(id, cancellationToken);
            if (!deleted)
            {
                return NotFound(new { Message = $"Client {id} introuvable." });
            }

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { Message = ex.Message });
        }
    }
}
