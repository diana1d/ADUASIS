using Aduasis.Api.Datos;
using Aduasis.Api.DTOs.Respuestas;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/permisos")]
[Authorize]
public class PermisosController : ControllerBase
{
    private readonly ContextoAduasis _contexto;

    public PermisosController(ContextoAduasis contexto)
    {
        _contexto = contexto;
    }

    /// <summary>
    /// Devuelve los módulos y permisos del usuario autenticado según su rol.
    /// El frontend usa esto para construir el menú y controlar qué acciones mostrar.
    /// </summary>
    [HttpGet("mis-permisos")]
    public async Task<ActionResult<RespuestaPermisos>> ObtenerMisPermisos()
    {
        var rolNombre = User.FindFirstValue(ClaimTypes.Role);
        if (string.IsNullOrEmpty(rolNombre))
            return Unauthorized();

        var rol = await _contexto.Roles
            .Include(r => r.PermisosRol)
                .ThenInclude(p => p.Modulo)
            .FirstOrDefaultAsync(r => r.Nombre == rolNombre && r.Activo);

        if (rol == null)
            return NotFound("Rol no encontrado.");

        var respuesta = new RespuestaPermisos
        {
            Rol = rol.Nombre,
            Modulos = rol.PermisosRol
                .Where(p => p.PuedeVer && p.Modulo.Activo)
                .OrderBy(p => p.Modulo.Orden)
                .Select(p => new RespuestaPermisoModulo
                {
                    Codigo        = p.Modulo.Codigo,
                    Nombre        = p.Modulo.Nombre,
                    Icono         = p.Modulo.Icono,
                    Ruta          = p.Modulo.Ruta,
                    Orden         = p.Modulo.Orden,
                    PuedeVer      = p.PuedeVer,
                    PuedeCrear    = p.PuedeCrear,
                    PuedeEditar   = p.PuedeEditar,
                    PuedeEliminar = p.PuedeEliminar
                })
                .ToList()
        };

        return Ok(respuesta);
    }
}
