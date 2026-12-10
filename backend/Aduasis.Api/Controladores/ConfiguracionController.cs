using System.Security.Claims;
using Aduasis.Api.Datos;
using Aduasis.Api.DTOs.Respuestas;
using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/configuracion")]
[Authorize]
public class ConfiguracionController : ControllerBase
{
    private readonly ContextoAduasis _contexto;
    private readonly IRepositorioUsuarios _repoUsuarios;

    public ConfiguracionController(ContextoAduasis contexto, IRepositorioUsuarios repoUsuarios)
    {
        _contexto = contexto;
        _repoUsuarios = repoUsuarios;
    }

    // ── Parámetros del sistema ────────────────────────────────────────────────

    [HttpGet("parametros")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ObtenerParametros()
    {
        var items = await _contexto.ConfiguracionSistema
            .OrderBy(c => c.Grupo).ThenBy(c => c.Id)
            .ToListAsync();

        var dto = items.Select(c => new RespuestaConfiguracion
        {
            Id          = c.Id,
            Clave       = c.Clave,
            Valor       = c.Valor,
            Descripcion = c.Descripcion,
            Grupo       = c.Grupo
        });

        return Ok(dto);
    }

    [HttpPut("parametros/{clave}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarParametro(string clave, [FromBody] SolicitudActualizarConfiguracion solicitud)
    {
        var item = await _contexto.ConfiguracionSistema.FirstOrDefaultAsync(c => c.Clave == clave);
        if (item is null) return NotFound(new { mensaje = "Parámetro no encontrado." });

        item.Valor = solicitud.Valor.Trim();
        await _contexto.SaveChangesAsync();

        return Ok(new RespuestaConfiguracion
        {
            Id = item.Id, Clave = item.Clave, Valor = item.Valor,
            Descripcion = item.Descripcion, Grupo = item.Grupo
        });
    }

    // ── Permisos por rol ──────────────────────────────────────────────────────

    [HttpGet("permisos-rol")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ObtenerPermisosRol()
    {
        var items = await _contexto.PermisosRol
            .Include(p => p.Rol)
            .Include(p => p.Modulo)
            .OrderBy(p => p.Rol.Id)
            .ThenBy(p => p.Modulo.Orden)
            .ToListAsync();

        var dto = items.Select(p => new RespuestaPermisoRol
        {
            Id             = p.Id,
            RolId          = p.RolId,
            NombreRol      = p.Rol.Nombre,
            ModuloId       = p.ModuloId,
            NombreModulo   = p.Modulo.Nombre,
            CodigoModulo   = p.Modulo.Codigo,
            PuedeVer       = p.PuedeVer,
            PuedeCrear     = p.PuedeCrear,
            PuedeEditar    = p.PuedeEditar,
            PuedeEliminar  = p.PuedeEliminar
        });

        return Ok(dto);
    }

    [HttpPut("permisos-rol")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarPermisoRol([FromBody] SolicitudActualizarPermisosRol solicitud)
    {
        var permiso = await _contexto.PermisosRol
            .FirstOrDefaultAsync(p => p.RolId == solicitud.RolId && p.ModuloId == solicitud.ModuloId);

        if (permiso is null)
        {
            // Crear permiso nuevo si no existía
            permiso = new Modelos.PermisoRol
            {
                RolId    = solicitud.RolId,
                ModuloId = solicitud.ModuloId
            };
            await _contexto.PermisosRol.AddAsync(permiso);
        }

        permiso.PuedeVer      = solicitud.PuedeVer;
        permiso.PuedeCrear    = solicitud.PuedeCrear;
        permiso.PuedeEditar   = solicitud.PuedeEditar;
        permiso.PuedeEliminar = solicitud.PuedeEliminar;

        await _contexto.SaveChangesAsync();
        return Ok(new { mensaje = "Permisos actualizados correctamente." });
    }

    // ── Cambiar contraseña propia ─────────────────────────────────────────────

    [HttpPut("cambiar-contrasena")]
    public async Task<IActionResult> CambiarContrasena([FromBody] SolicitudCambiarContrasenaPropia solicitud)
    {
        var usuarioId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var usuario   = await _repoUsuarios.ObtenerPorIdAsync(usuarioId);

        if (usuario is null) return NotFound(new { mensaje = "Usuario no encontrado." });

        if (!BCrypt.Net.BCrypt.Verify(solicitud.ContrasenaActual, usuario.HashContrasena))
            return BadRequest(new { mensaje = "La contraseña actual es incorrecta." });

        if (solicitud.NuevaContrasena.Length < 8)
            return BadRequest(new { mensaje = "La nueva contraseña debe tener al menos 8 caracteres." });

        usuario.HashContrasena = BCrypt.Net.BCrypt.HashPassword(solicitud.NuevaContrasena);
        await _repoUsuarios.ActualizarAsync(usuario);

        return Ok(new { mensaje = "Contraseña actualizada correctamente." });
    }

    // ── Módulos disponibles ───────────────────────────────────────────────────

    [HttpGet("modulos")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ObtenerModulos()
    {
        var modulos = await _contexto.Modulos
            .OrderBy(m => m.Orden)
            .Select(m => new { m.Id, m.Codigo, m.Nombre, m.Icono, m.Ruta, m.Orden, m.Activo })
            .ToListAsync();

        return Ok(modulos);
    }

    [HttpPut("modulos/{id:int}/activo")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ToggleModulo(int id)
    {
        var modulo = await _contexto.Modulos.FindAsync(id);
        if (modulo is null) return NotFound(new { mensaje = "Módulo no encontrado." });

        // No se puede desactivar el Panel ni la Configuración
        if (modulo.Codigo == "panel" || modulo.Codigo == "configuracion")
            return BadRequest(new { mensaje = "Este módulo no puede desactivarse." });

        modulo.Activo = !modulo.Activo;
        await _contexto.SaveChangesAsync();

        return Ok(new { mensaje = $"Módulo {(modulo.Activo ? "activado" : "desactivado")}.", activo = modulo.Activo });
    }
}
