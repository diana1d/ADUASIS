using Aduasis.Api.DTOs.Respuestas;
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
    private readonly IRepositorioUbicaciones _repo;

    public UbicacionesController(IRepositorioUbicaciones repo)
    {
        _repo = repo;
    }

    // ── Edificios ────────────────────────────────────────────────────────────

    [HttpGet("edificios")]
    public async Task<IActionResult> ObtenerEdificios([FromQuery] bool soloActivos = true)
    {
        var items = await _repo.ObtenerEdificiosAsync(soloActivos);
        var dto = items.Select(e => new RespuestaEdificio
        {
            Id          = e.Id,
            Nombre      = e.Nombre,
            Descripcion = e.Descripcion,
            Activo      = e.Activo
        });
        return Ok(dto);
    }

    [HttpPost("edificios")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearEdificio([FromBody] SolicitudCatalogoUbicacion solicitud)
    {
        try
        {
            var entidad = new Edificio
            {
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creado = await _repo.AgregarEdificioAsync(entidad);
            return StatusCode(201, new RespuestaEdificio { Id = creado.Id, Nombre = creado.Nombre, Descripcion = creado.Descripcion, Activo = creado.Activo });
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
        var entidad = await _repo.ObtenerEdificioPorIdAsync(id);
        if (entidad is null) return NotFound(new { mensaje = "Edificio no encontrado." });

        entidad.Nombre      = solicitud.Nombre.Trim();
        entidad.Descripcion = solicitud.Descripcion?.Trim();
        entidad.Activo      = solicitud.Activo;
        await _repo.ActualizarEdificioAsync(entidad);
        return Ok(new RespuestaEdificio { Id = entidad.Id, Nombre = entidad.Nombre, Descripcion = entidad.Descripcion, Activo = entidad.Activo });
    }

    [HttpDelete("edificios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarEdificio(int id) =>
        await _repo.EliminarEdificioAsync(id) ? NoContent() : NotFound();

    // ── Pisos ────────────────────────────────────────────────────────────────

    [HttpGet("pisos")]
    public async Task<IActionResult> ObtenerPisos([FromQuery] int? edificioId = null, [FromQuery] bool soloActivos = true)
    {
        var items = await _repo.ObtenerPisosAsync(edificioId, soloActivos);
        var dto = items.Select(p => new RespuestaPiso
        {
            Id              = p.Id,
            EdificioId      = p.EdificioId,
            NombreEdificio  = p.Edificio?.Nombre ?? string.Empty,
            Nombre          = p.Nombre,
            Orden           = p.Orden,
            Activo          = p.Activo
        });
        return Ok(dto);
    }

    [HttpPost("pisos")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearPiso([FromBody] SolicitudCatalogoPiso solicitud)
    {
        try
        {
            var entidad = new Piso
            {
                EdificioId = solicitud.EdificioId,
                Nombre     = solicitud.Nombre.Trim(),
                Orden      = solicitud.Orden,
                Activo     = true,
                CreadoEn   = DateTime.UtcNow
            };
            var creado = await _repo.AgregarPisoAsync(entidad);
            return StatusCode(201, new RespuestaPiso { Id = creado.Id, EdificioId = creado.EdificioId, Nombre = creado.Nombre, Orden = creado.Orden, Activo = creado.Activo });
        }
        catch (Exception ex) when (EsDuplicado(ex))
        {
            return Conflict(new { mensaje = "Ya existe un piso con ese nombre en este edificio." });
        }
    }

    [HttpPut("pisos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarPiso(int id, [FromBody] SolicitudCatalogoPiso solicitud)
    {
        var entidad = await _repo.ObtenerPisoPorIdAsync(id);
        if (entidad is null) return NotFound(new { mensaje = "Piso no encontrado." });

        entidad.Nombre = solicitud.Nombre.Trim();
        entidad.Orden  = solicitud.Orden;
        entidad.Activo = solicitud.Activo;
        await _repo.ActualizarPisoAsync(entidad);
        return Ok(new RespuestaPiso { Id = entidad.Id, EdificioId = entidad.EdificioId, Nombre = entidad.Nombre, Orden = entidad.Orden, Activo = entidad.Activo });
    }

    [HttpDelete("pisos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarPiso(int id) =>
        await _repo.EliminarPisoAsync(id) ? NoContent() : NotFound();

    // ── Áreas ────────────────────────────────────────────────────────────────

    [HttpGet("areas")]
    public async Task<IActionResult> ObtenerAreas([FromQuery] int? pisoId = null, [FromQuery] bool soloActivos = true)
    {
        var items = await _repo.ObtenerAreasAsync(pisoId, soloActivos);
        var dto = items.Select(a => new RespuestaArea
        {
            Id          = a.Id,
            PisoId      = a.PisoId,
            NombrePiso  = a.Piso?.Nombre ?? string.Empty,
            Nombre      = a.Nombre,
            Descripcion = a.Descripcion,
            Activo      = a.Activo
        });
        return Ok(dto);
    }

    [HttpPost("areas")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearArea([FromBody] SolicitudCatalogoArea solicitud)
    {
        try
        {
            var entidad = new Area
            {
                PisoId      = solicitud.PisoId,
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creada = await _repo.AgregarAreaAsync(entidad);
            return StatusCode(201, new RespuestaArea { Id = creada.Id, PisoId = creada.PisoId, Nombre = creada.Nombre, Descripcion = creada.Descripcion, Activo = creada.Activo });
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
        var entidad = await _repo.ObtenerAreaPorIdAsync(id);
        if (entidad is null) return NotFound(new { mensaje = "Área no encontrada." });

        entidad.Nombre      = solicitud.Nombre.Trim();
        entidad.Descripcion = solicitud.Descripcion?.Trim();
        entidad.Activo      = solicitud.Activo;
        await _repo.ActualizarAreaAsync(entidad);
        return Ok(new RespuestaArea { Id = entidad.Id, PisoId = entidad.PisoId, Nombre = entidad.Nombre, Descripcion = entidad.Descripcion, Activo = entidad.Activo });
    }

    [HttpDelete("areas/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarArea(int id) =>
        await _repo.EliminarAreaAsync(id) ? NoContent() : NotFound();

    // ── Espacios ─────────────────────────────────────────────────────────────

    [HttpGet("espacios")]
    public async Task<IActionResult> ObtenerEspacios([FromQuery] int? pisoId = null, [FromQuery] bool soloActivos = true)
    {
        var items = await _repo.ObtenerEspaciosAsync(pisoId, soloActivos);
        var dto = items.Select(e => new RespuestaEspacio
        {
            Id          = e.Id,
            PisoId      = e.PisoId,
            NombrePiso  = e.Piso?.Nombre ?? string.Empty,
            AreaId      = e.AreaId,
            AreaNombre  = e.Area?.Nombre,
            Nombre      = e.Nombre,
            Descripcion = e.Descripcion,
            Activo      = e.Activo
        });
        return Ok(dto);
    }

    [HttpPost("espacios")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearEspacio([FromBody] SolicitudCatalogoEspacio solicitud)
    {
        try
        {
            var entidad = new Espacio
            {
                PisoId      = solicitud.PisoId,
                AreaId      = solicitud.AreaId,
                Nombre      = solicitud.Nombre.Trim(),
                Descripcion = solicitud.Descripcion?.Trim(),
                Activo      = true,
                CreadoEn    = DateTime.UtcNow
            };
            var creado = await _repo.AgregarEspacioAsync(entidad);
            return StatusCode(201, new RespuestaEspacio { Id = creado.Id, PisoId = creado.PisoId, AreaId = creado.AreaId, Nombre = creado.Nombre, Descripcion = creado.Descripcion, Activo = creado.Activo });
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
        var entidad = await _repo.ObtenerEspacioPorIdAsync(id);
        if (entidad is null) return NotFound(new { mensaje = "Espacio no encontrado." });

        entidad.Nombre      = solicitud.Nombre.Trim();
        entidad.Descripcion = solicitud.Descripcion?.Trim();
        entidad.AreaId      = solicitud.AreaId;
        entidad.Activo      = solicitud.Activo;
        await _repo.ActualizarEspacioAsync(entidad);
        return Ok(new RespuestaEspacio { Id = entidad.Id, PisoId = entidad.PisoId, AreaId = entidad.AreaId, Nombre = entidad.Nombre, Descripcion = entidad.Descripcion, Activo = entidad.Activo });
    }

    [HttpDelete("espacios/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarEspacio(int id) =>
        await _repo.EliminarEspacioAsync(id) ? NoContent() : NotFound();

    // ── Helper ───────────────────────────────────────────────────────────────

    private static bool EsDuplicado(Exception ex) =>
        ex.InnerException?.Message.Contains("23505") == true ||
        ex.InnerException?.Message.Contains("unicidad") == true ||
        ex.InnerException?.Message.Contains("unique") == true;
}
