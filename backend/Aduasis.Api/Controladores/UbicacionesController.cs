using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/ubicaciones")]
[Authorize]
public class UbicacionesController : ControllerBase
{
    private readonly IRepositorioUbicaciones _repoUbicaciones;

    public UbicacionesController(IRepositorioUbicaciones repoUbicaciones)
    {
        _repoUbicaciones = repoUbicaciones;
    }

    // ── Edificios ────────────────────────────────────

    [HttpGet("edificios")]
    public async Task<IActionResult> ObtenerEdificios([FromQuery] bool soloActivos = true) =>
        Ok(await _repoUbicaciones.ObtenerEdificiosAsync(soloActivos));

    [HttpDelete("edificios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarEdificio(int id) =>
        await _repoUbicaciones.EliminarEdificioAsync(id) ? NoContent() : NotFound();

    [HttpPost("edificios")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearEdificio([FromBody] SolicitudCatalogoUbicacion solicitud)
    {
        try
        {
            var edificio = new Edificio
            {
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creado = await _repoUbicaciones.AgregarEdificioAsync(edificio);
            return CreatedAtAction(nameof(ObtenerEdificios), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        {
            return Conflict(new { mensaje = "Ya existe un edificio con ese nombre." });
        }
    }

    [HttpPut("edificios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarEdificio(int id, [FromBody] SolicitudCatalogoUbicacion solicitud)
    {
        var existente = await _repoUbicaciones.ObtenerEdificioPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Edificio no encontrado." });

        existente.Nombre      = solicitud.Nombre.Trim();
        existente.Descripcion = solicitud.Descripcion?.Trim();
        existente.Activo      = solicitud.Activo;
        await _repoUbicaciones.ActualizarEdificioAsync(existente);
        return Ok(existente);
    }

    // ── Pisos ────────────────────────────────────────

    [HttpGet("pisos")]
    public async Task<IActionResult> ObtenerPisos([FromQuery] int? edificioId = null, [FromQuery] bool soloActivos = true) =>
        Ok(await _repoUbicaciones.ObtenerPisosAsync(edificioId, soloActivos));

    [HttpDelete("pisos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarPiso(int id) =>
        await _repoUbicaciones.EliminarPisoAsync(id) ? NoContent() : NotFound();

    [HttpPost("pisos")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearPiso([FromBody] SolicitudCatalogoPiso solicitud)
    {
        try
        {
            var piso = new Piso
            {
                EdificioId = solicitud.EdificioId,
                Nombre     = solicitud.Nombre.Trim(),
                Orden      = solicitud.Orden,
                Activo     = true,
                CreadoEn   = DateTime.UtcNow
            };
            var creado = await _repoUbicaciones.AgregarPisoAsync(piso);
            return CreatedAtAction(nameof(ObtenerPisos), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (ex.InnerException?.Message.Contains("23505") == true
                                || ex.InnerException?.Message.Contains("unicidad") == true
                                || ex.InnerException?.Message.Contains("unique") == true)
        {
            return Conflict(new { mensaje = "Ya existe un piso con ese nombre en este edificio." });
        }
    }

    [HttpPut("pisos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarPiso(int id, [FromBody] SolicitudCatalogoPiso solicitud)
    {
        var existente = await _repoUbicaciones.ObtenerPisoPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Piso no encontrado." });

        existente.Nombre = solicitud.Nombre.Trim();
        existente.Orden  = solicitud.Orden;
        existente.Activo = solicitud.Activo;
        await _repoUbicaciones.ActualizarPisoAsync(existente);
        return Ok(existente);
    }

    // ── Áreas ────────────────────────────────────────

    [HttpGet("areas")]
    public async Task<IActionResult> ObtenerAreas([FromQuery] int? pisoId = null, [FromQuery] bool soloActivos = true) =>
        Ok(await _repoUbicaciones.ObtenerAreasAsync(pisoId, soloActivos));

    [HttpDelete("areas/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarArea(int id) =>
        await _repoUbicaciones.EliminarAreaAsync(id) ? NoContent() : NotFound();

    [HttpPost("areas")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearArea([FromBody] SolicitudCatalogoArea solicitud)
    {
        try
        {
            var area = new Area
            {
                PisoId      = solicitud.PisoId,
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creada = await _repoUbicaciones.AgregarAreaAsync(area);
            return CreatedAtAction(nameof(ObtenerAreas), new { id = creada.Id }, creada);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        {
            return Conflict(new { mensaje = "Ya existe un área con ese nombre en este piso." });
        }
    }

    [HttpPut("areas/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarArea(int id, [FromBody] SolicitudCatalogoArea solicitud)
    {
        var existente = await _repoUbicaciones.ObtenerAreaPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Área no encontrada." });

        existente.Nombre      = solicitud.Nombre.Trim();
        existente.Descripcion = solicitud.Descripcion?.Trim();
        existente.Activo      = solicitud.Activo;
        await _repoUbicaciones.ActualizarAreaAsync(existente);
        return Ok(existente);
    }

    // ── Espacios ─────────────────────────────────────

    [HttpGet("espacios")]
    public async Task<IActionResult> ObtenerEspacios([FromQuery] int? pisoId = null, [FromQuery] bool soloActivos = true) =>
        Ok(await _repoUbicaciones.ObtenerEspaciosAsync(pisoId, soloActivos));

    [HttpDelete("espacios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarEspacio(int id) =>
        await _repoUbicaciones.EliminarEspacioAsync(id) ? NoContent() : NotFound();

    [HttpPost("espacios")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearEspacio([FromBody] SolicitudCatalogoEspacio solicitud)
    {
        try
        {
            var espacio = new Espacio
            {
                PisoId      = solicitud.PisoId,
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creado = await _repoUbicaciones.AgregarEspacioAsync(espacio);
            return CreatedAtAction(nameof(ObtenerEspacios), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        {
            return Conflict(new { mensaje = "Ya existe un espacio con ese nombre en este piso." });
        }
    }

    [HttpPut("espacios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarEspacio(int id, [FromBody] SolicitudCatalogoEspacio solicitud)
    {
        var existente = await _repoUbicaciones.ObtenerEspacioPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Espacio no encontrado." });

        existente.Nombre      = solicitud.Nombre.Trim();
        existente.Descripcion = solicitud.Descripcion?.Trim();
        existente.Activo      = solicitud.Activo;
        await _repoUbicaciones.ActualizarEspacioAsync(existente);
        return Ok(existente);
    }

    // ── Helper ───────────────────────────────────────
    private static bool EsDuplicado(Exception ex) =>
        ex.InnerException?.Message.Contains("23505") == true ||
        ex.InnerException?.Message.Contains("unicidad") == true ||
        ex.InnerException?.Message.Contains("unique") == true;
}
