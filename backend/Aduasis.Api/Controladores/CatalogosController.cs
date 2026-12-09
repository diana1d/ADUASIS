using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/catalogos")]
[Authorize]
public class CatalogosController : ControllerBase
{
    private readonly IRepositorioCatalogos _repoCatalogos;

    public CatalogosController(IRepositorioCatalogos repoCatalogos)
    {
        _repoCatalogos = repoCatalogos;
    }

    // ── Tipos de activo ──────────────────────────────

    // soloActivos=true para formularios de activos, soloActivos=false para página de administración
    [HttpGet("tipos-activo")]
    public async Task<IActionResult> ObtenerTiposActivo([FromQuery] bool soloActivos = true) =>
        Ok(await _repoCatalogos.ObtenerTiposActivoAsync(soloActivos));

    [HttpPost("tipos-activo")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearTipoActivo([FromBody] SolicitudCatalogo solicitud)
    {
        try
        {
            var tipo = new TipoActivo { Nombre = solicitud.Nombre.Trim(), Descripcion = solicitud.Descripcion?.Trim(), Activo = true, CreadoEn = DateTime.UtcNow };
            var creado = await _repoCatalogos.AgregarTipoActivoAsync(tipo);
            return CreatedAtAction(nameof(ObtenerTiposActivo), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        { return Conflict(new { mensaje = "Ya existe un tipo de activo con ese nombre." }); }
    }

    [HttpPut("tipos-activo/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarTipoActivo(int id, [FromBody] SolicitudCatalogo solicitud)
    {
        var existente = await _repoCatalogos.ObtenerTipoActivoPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Tipo de activo no encontrado." });
        existente.Nombre = solicitud.Nombre.Trim(); existente.Descripcion = solicitud.Descripcion?.Trim(); existente.Activo = solicitud.Activo;
        await _repoCatalogos.ActualizarTipoActivoAsync(existente);
        return Ok(existente);
    }

    [HttpDelete("tipos-activo/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarTipoActivo(int id)
    {
        var eliminado = await _repoCatalogos.EliminarTipoActivoAsync(id);
        return eliminado ? NoContent() : NotFound();
    }

    // ── Marcas ───────────────────────────────────────

    [HttpGet("marcas")]
    public async Task<IActionResult> ObtenerMarcas([FromQuery] bool soloActivos = true) =>
        Ok(await _repoCatalogos.ObtenerMarcasAsync(soloActivos));

    [HttpPost("marcas")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearMarca([FromBody] SolicitudCatalogo solicitud)
    {
        try
        {
            var marca = new Marca { Nombre = solicitud.Nombre.Trim(), Activo = true, CreadoEn = DateTime.UtcNow };
            var creada = await _repoCatalogos.AgregarMarcaAsync(marca);
            return CreatedAtAction(nameof(ObtenerMarcas), new { id = creada.Id }, creada);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        { return Conflict(new { mensaje = "Ya existe una marca con ese nombre." }); }
    }

    [HttpPut("marcas/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarMarca(int id, [FromBody] SolicitudCatalogo solicitud)
    {
        var existente = await _repoCatalogos.ObtenerMarcaPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Marca no encontrada." });
        existente.Nombre = solicitud.Nombre.Trim(); existente.Activo = solicitud.Activo;
        await _repoCatalogos.ActualizarMarcaAsync(existente);
        return Ok(existente);
    }

    [HttpDelete("marcas/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarMarca(int id)
    {
        var eliminado = await _repoCatalogos.EliminarMarcaAsync(id);
        return eliminado ? NoContent() : NotFound();
    }

    // ── Modelos ──────────────────────────────────────

    [HttpGet("modelos")]
    public async Task<IActionResult> ObtenerModelos([FromQuery] int? marcaId = null, [FromQuery] bool soloActivos = true) =>
        Ok(await _repoCatalogos.ObtenerModelosAsync(marcaId, soloActivos));

    [HttpPost("modelos")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearModelo([FromBody] SolicitudCatalogoModelo solicitud)
    {
        try
        {
            var modelo = new ModeloActivo { MarcaId = solicitud.MarcaId, Nombre = solicitud.Nombre.Trim(), Activo = true, CreadoEn = DateTime.UtcNow };
            var creado = await _repoCatalogos.AgregarModeloAsync(modelo);
            return CreatedAtAction(nameof(ObtenerModelos), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        { return Conflict(new { mensaje = "Ya existe ese modelo para esta marca." }); }
    }

    [HttpPut("modelos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarModelo(int id, [FromBody] SolicitudCatalogoModelo solicitud)
    {
        var existente = await _repoCatalogos.ObtenerModeloPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Modelo no encontrado." });
        existente.MarcaId = solicitud.MarcaId; existente.Nombre = solicitud.Nombre.Trim(); existente.Activo = solicitud.Activo;
        await _repoCatalogos.ActualizarModeloAsync(existente);
        return Ok(existente);
    }

    [HttpDelete("modelos/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarModelo(int id)
    {
        var eliminado = await _repoCatalogos.EliminarModeloAsync(id);
        return eliminado ? NoContent() : NotFound();
    }

    // ── Estados de activo ────────────────────────────

    [HttpGet("estados-activo")]
    public async Task<IActionResult> ObtenerEstadosActivo([FromQuery] bool soloActivos = true) =>
        Ok(await _repoCatalogos.ObtenerEstadosActivoAsync(soloActivos));

    [HttpPost("estados-activo")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CrearEstadoActivo([FromBody] SolicitudCatalogo solicitud)
    {
        try
        {
            var estado = new EstadoActivo { Nombre = solicitud.Nombre.Trim(), Descripcion = solicitud.Descripcion?.Trim(), Activo = true, CreadoEn = DateTime.UtcNow };
            var creado = await _repoCatalogos.AgregarEstadoActivoAsync(estado);
            return CreatedAtAction(nameof(ObtenerEstadosActivo), new { id = creado.Id }, creado);
        }
        catch (Exception ex) when (EsDuplicado(ex))
        { return Conflict(new { mensaje = "Ya existe un estado con ese nombre." }); }
    }

    [HttpPut("estados-activo/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> ActualizarEstadoActivo(int id, [FromBody] SolicitudCatalogo solicitud)
    {
        var existente = await _repoCatalogos.ObtenerEstadoActivoPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Estado de activo no encontrado." });
        existente.Nombre = solicitud.Nombre.Trim(); existente.Descripcion = solicitud.Descripcion?.Trim(); existente.Activo = solicitud.Activo;
        await _repoCatalogos.ActualizarEstadoActivoAsync(existente);
        return Ok(existente);
    }

    [HttpDelete("estados-activo/{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> EliminarEstadoActivo(int id)
    {
        var eliminado = await _repoCatalogos.EliminarEstadoActivoAsync(id);
        return eliminado ? NoContent() : NotFound();
    }

    // ── Helper ───────────────────────────────────────
    private static bool EsDuplicado(Exception ex) =>
        ex.InnerException?.Message.Contains("23505") == true ||
        ex.InnerException?.Message.Contains("unicidad") == true ||
        ex.InnerException?.Message.Contains("unique") == true;
}
