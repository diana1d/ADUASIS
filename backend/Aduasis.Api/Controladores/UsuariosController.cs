using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/usuarios")]
[Authorize]
public class UsuariosController : ControllerBase
{
    private readonly IServicioUsuarios _servicio;

    public UsuariosController(IServicioUsuarios servicio)
    {
        _servicio = servicio;
    }

    // GET /api/usuarios — solo Administrador
    [HttpGet]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Listar()
    {
        var usuarios = await _servicio.ListarAsync();
        return Ok(usuarios);
    }

    // GET /api/usuarios/{id}
    [HttpGet("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var usuario = await _servicio.ObtenerPorIdAsync(id);
        if (usuario == null) return NotFound();
        return Ok(usuario);
    }

    // POST /api/usuarios — solo Administrador
    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Crear([FromBody] SolicitudCrearUsuario solicitud)
    {
        try
        {
            var usuario = await _servicio.CrearAsync(solicitud);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = usuario.Id }, usuario);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    // PUT /api/usuarios/{id} — solo Administrador
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] SolicitudActualizarUsuario solicitud)
    {
        try
        {
            var usuario = await _servicio.ActualizarAsync(id, solicitud);
            return Ok(usuario);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    // PATCH /api/usuarios/{id}/contrasena — el propio usuario o el Administrador
    [HttpPatch("{id:int}/contrasena")]
    public async Task<IActionResult> CambiarContrasena(int id, [FromBody] SolicitudCambiarContrasena solicitud)
    {
        // Solo el propio usuario o el Administrador puede cambiar la contraseña
        var idActual = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");
        var esAdmin = User.IsInRole("Administrador");

        if (idActual != id && !esAdmin)
            return Forbid();

        try
        {
            await _servicio.CambiarContrasenaAsync(id, solicitud);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException ex)
        {
            return BadRequest(new { mensaje = ex.Message });
        }
    }

    // DELETE /api/usuarios/{id} — solo Administrador (desactiva, no elimina)
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var eliminado = await _servicio.EliminarAsync(id);
        if (!eliminado) return NotFound();
        return NoContent();
    }
}
