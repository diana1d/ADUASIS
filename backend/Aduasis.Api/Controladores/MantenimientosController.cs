using System.Security.Claims;
using Aduasis.Api.DTOs.Respuestas;
using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Aduasis.Api.Controladores;

[ApiController]
[Route("api/mantenimientos")]
[Authorize(Roles = "Administrador,Pasante")]
public class MantenimientosController : ControllerBase
{
    private readonly IRepositorioMantenimientos _repo;

    public MantenimientosController(IRepositorioMantenimientos repo)
    {
        _repo = repo;
    }

    // GET /api/mantenimientos
    [HttpGet]
    public async Task<IActionResult> ObtenerTodos([FromQuery] int? anio, [FromQuery] int? trimestre)
    {
        var items = await _repo.ObtenerTodosAsync(anio, trimestre);
        var dto = items.Select(m => new RespuestaMantenimiento
        {
            Id                  = m.Id,
            NumeroCorrelativo   = m.NumeroCorrelativo,
            Trimestre           = m.Trimestre,
            Anio                = m.Anio,
            FechaInicio         = m.FechaInicio,
            FechaFin            = m.FechaFin,
            Lugar               = m.Lugar,
            AreaOrganizacional  = m.AreaOrganizacional,
            Observaciones       = m.Observaciones,
            RegistradoPor       = $"{m.RegistradoPor.Nombre} {m.RegistradoPor.Apellido}",
            TotalActivos        = m.Detalles.Count,
            CreadoEn            = m.CreadoEn
        });
        return Ok(dto);
    }

    // GET /api/mantenimientos/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var m = await _repo.ObtenerPorIdAsync(id);
        if (m is null) return NotFound(new { mensaje = "Mantenimiento no encontrado." });

        return Ok(MapearRespuesta(m));
    }

    // POST /api/mantenimientos
    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] SolicitudCrearMantenimiento solicitud)
    {
        if (solicitud.Trimestre < 1 || solicitud.Trimestre > 4)
            return BadRequest(new { mensaje = "El trimestre debe ser entre 1 y 4." });

        var usuarioId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var correlativo = await _repo.ObtenerSiguienteCorrelativoAsync(solicitud.Anio);

        var mantenimiento = new Mantenimiento
        {
            NumeroCorrelativo  = correlativo,
            Trimestre          = solicitud.Trimestre,
            Anio               = solicitud.Anio,
            FechaInicio        = solicitud.FechaInicio,
            FechaFin           = solicitud.FechaFin,
            Lugar              = solicitud.Lugar.Trim(),
            AreaOrganizacional = solicitud.AreaOrganizacional.Trim(),
            Observaciones      = solicitud.Observaciones?.Trim(),
            RegistradoPorId    = usuarioId,
            CreadoEn           = DateTime.UtcNow
        };

        // Agregar detalles si vienen en la solicitud
        int fila = 1;
        foreach (var d in solicitud.Detalles)
        {
            mantenimiento.Detalles.Add(new MantenimientoDetalle
            {
                ActivoId              = d.ActivoId,
                Fecha                 = d.Fecha,
                NumeroFila            = fila++,
                TrabajoLg             = d.TrabajoLg,
                TrabajoCp             = d.TrabajoCp,
                TrabajoMc             = d.TrabajoMc,
                TrabajoAs             = d.TrabajoAs,
                TrabajoDs             = d.TrabajoDs,
                TrabajoEd             = d.TrabajoEd,
                TrabajoObservacion    = d.TrabajoObservacion?.Trim(),
                EstadoEquipo          = d.EstadoEquipo,
                PrecintoTipo          = d.PrecintoTipo,
                PrecintoJustificacion = d.PrecintoJustificacion,
                PrecintoNumero        = d.PrecintoNumero?.Trim()
            });
        }

        var creado = await _repo.CrearAsync(mantenimiento);
        var resultado = await _repo.ObtenerPorIdAsync(creado.Id);
        return StatusCode(201, MapearRespuesta(resultado!));
    }

    // PUT /api/mantenimientos/{id}
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] SolicitudActualizarMantenimiento solicitud)
    {
        var existente = await _repo.ObtenerPorIdAsync(id);
        if (existente is null) return NotFound(new { mensaje = "Mantenimiento no encontrado." });

        existente.Trimestre          = solicitud.Trimestre;
        existente.Anio               = solicitud.Anio;
        existente.FechaInicio        = solicitud.FechaInicio;
        existente.FechaFin           = solicitud.FechaFin;
        existente.Lugar              = solicitud.Lugar.Trim();
        existente.AreaOrganizacional = solicitud.AreaOrganizacional.Trim();
        existente.Observaciones      = solicitud.Observaciones?.Trim();

        await _repo.ActualizarAsync(existente);
        var resultado = await _repo.ObtenerPorIdAsync(id);
        return Ok(MapearRespuesta(resultado!));
    }

    // DELETE /api/mantenimientos/{id}
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Eliminar(int id) =>
        await _repo.EliminarAsync(id) ? NoContent() : NotFound();

    // POST /api/mantenimientos/{id}/detalles
    [HttpPost("{id:int}/detalles")]
    public async Task<IActionResult> AgregarDetalle(int id, [FromBody] SolicitudMantenimientoDetalle solicitud)
    {
        var mantenimiento = await _repo.ObtenerPorIdAsync(id);
        if (mantenimiento is null) return NotFound(new { mensaje = "Mantenimiento no encontrado." });

        int siguienteFila = mantenimiento.Detalles.Any()
            ? mantenimiento.Detalles.Max(d => d.NumeroFila) + 1
            : 1;

        var detalle = new MantenimientoDetalle
        {
            MantenimientoId       = id,
            ActivoId              = solicitud.ActivoId,
            Fecha                 = solicitud.Fecha,
            NumeroFila            = siguienteFila,
            TrabajoLg             = solicitud.TrabajoLg,
            TrabajoCp             = solicitud.TrabajoCp,
            TrabajoMc             = solicitud.TrabajoMc,
            TrabajoAs             = solicitud.TrabajoAs,
            TrabajoDs             = solicitud.TrabajoDs,
            TrabajoEd             = solicitud.TrabajoEd,
            TrabajoObservacion    = solicitud.TrabajoObservacion?.Trim(),
            EstadoEquipo          = solicitud.EstadoEquipo,
            PrecintoTipo          = solicitud.PrecintoTipo,
            PrecintoJustificacion = solicitud.PrecintoJustificacion,
            PrecintoNumero        = solicitud.PrecintoNumero?.Trim()
        };

        await _repo.AgregarDetalleAsync(detalle);
        var creado = await _repo.ObtenerDetallePorIdAsync(detalle.Id);
        return StatusCode(201, MapearDetalleRespuesta(creado!));
    }

    // PUT /api/mantenimientos/{id}/detalles/{detalleId}
    [HttpPut("{id:int}/detalles/{detalleId:int}")]
    public async Task<IActionResult> ActualizarDetalle(int id, int detalleId, [FromBody] SolicitudMantenimientoDetalle solicitud)
    {
        var detalle = await _repo.ObtenerDetallePorIdAsync(detalleId);
        if (detalle is null || detalle.MantenimientoId != id)
            return NotFound(new { mensaje = "Detalle no encontrado." });

        detalle.ActivoId              = solicitud.ActivoId;
        detalle.Fecha                 = solicitud.Fecha;
        detalle.TrabajoLg             = solicitud.TrabajoLg;
        detalle.TrabajoCp             = solicitud.TrabajoCp;
        detalle.TrabajoMc             = solicitud.TrabajoMc;
        detalle.TrabajoAs             = solicitud.TrabajoAs;
        detalle.TrabajoDs             = solicitud.TrabajoDs;
        detalle.TrabajoEd             = solicitud.TrabajoEd;
        detalle.TrabajoObservacion    = solicitud.TrabajoObservacion?.Trim();
        detalle.EstadoEquipo          = solicitud.EstadoEquipo;
        detalle.PrecintoTipo          = solicitud.PrecintoTipo;
        detalle.PrecintoJustificacion = solicitud.PrecintoJustificacion;
        detalle.PrecintoNumero        = solicitud.PrecintoNumero?.Trim();

        await _repo.ActualizarDetalleAsync(detalle);
        var actualizado = await _repo.ObtenerDetallePorIdAsync(detalleId);
        return Ok(MapearDetalleRespuesta(actualizado!));
    }

    // DELETE /api/mantenimientos/{id}/detalles/{detalleId}
    [HttpDelete("{id:int}/detalles/{detalleId:int}")]
    public async Task<IActionResult> EliminarDetalle(int id, int detalleId)
    {
        var detalle = await _repo.ObtenerDetallePorIdAsync(detalleId);
        if (detalle is null || detalle.MantenimientoId != id)
            return NotFound(new { mensaje = "Detalle no encontrado." });

        await _repo.EliminarDetalleAsync(detalleId);
        return NoContent();
    }

    // ── Helpers de mapeo ─────────────────────────────────────────────────────

    private static RespuestaMantenimiento MapearRespuesta(Mantenimiento m) => new()
    {
        Id                 = m.Id,
        NumeroCorrelativo  = m.NumeroCorrelativo,
        Trimestre          = m.Trimestre,
        Anio               = m.Anio,
        FechaInicio        = m.FechaInicio,
        FechaFin           = m.FechaFin,
        Lugar              = m.Lugar,
        AreaOrganizacional = m.AreaOrganizacional,
        Observaciones      = m.Observaciones,
        RegistradoPor      = $"{m.RegistradoPor?.Nombre} {m.RegistradoPor?.Apellido}",
        TotalActivos       = m.Detalles.Count,
        CreadoEn           = m.CreadoEn,
        Detalles           = m.Detalles.OrderBy(d => d.NumeroFila).Select(MapearDetalleRespuesta).ToList()
    };

    private static RespuestaMantenimientoDetalle MapearDetalleRespuesta(MantenimientoDetalle d) => new()
    {
        Id                    = d.Id,
        NumeroFila            = d.NumeroFila,
        Fecha                 = d.Fecha,
        ActivoId              = d.ActivoId,
        CodigoActivo          = d.Activo?.CodigoActivo ?? string.Empty,
        NombreDescriptivo     = d.Activo?.NombreDescriptivo ?? string.Empty,
        TipoActivo            = d.Activo?.TipoActivo?.Nombre ?? string.Empty,
        ResponsableActivo     = d.Activo?.UsuarioAsignado != null
                                    ? $"{d.Activo.UsuarioAsignado.Nombre} {d.Activo.UsuarioAsignado.Apellido}"
                                    : null,
        TrabajoLg             = d.TrabajoLg,
        TrabajoCp             = d.TrabajoCp,
        TrabajoMc             = d.TrabajoMc,
        TrabajoAs             = d.TrabajoAs,
        TrabajoDs             = d.TrabajoDs,
        TrabajoEd             = d.TrabajoEd,
        TrabajoObservacion    = d.TrabajoObservacion,
        EstadoEquipo          = d.EstadoEquipo,
        PrecintoTipo          = d.PrecintoTipo,
        PrecintoJustificacion = d.PrecintoJustificacion,
        PrecintoNumero        = d.PrecintoNumero
    };
}
