namespace Aduasis.Api.DTOs.Solicitudes;

public class SolicitudCrearMantenimiento
{
    public int Trimestre { get; set; }
    public int Anio { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly? FechaFin { get; set; }
    public string Lugar { get; set; } = "La Paz";
    public string AreaOrganizacional { get; set; } = string.Empty;
    public string? Observaciones { get; set; }
    public List<SolicitudMantenimientoDetalle> Detalles { get; set; } = [];
}

public class SolicitudActualizarMantenimiento
{
    public int Trimestre { get; set; }
    public int Anio { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly? FechaFin { get; set; }
    public string Lugar { get; set; } = "La Paz";
    public string AreaOrganizacional { get; set; } = string.Empty;
    public string? Observaciones { get; set; }
}

public class SolicitudMantenimientoDetalle
{
    public int ActivoId { get; set; }
    public DateOnly Fecha { get; set; }

    // Trabajos realizados
    public bool TrabajoLg { get; set; }
    public bool TrabajoCp { get; set; }
    public bool TrabajoMc { get; set; }
    public bool TrabajoAs { get; set; }
    public bool TrabajoDs { get; set; }
    public bool TrabajoEd { get; set; }
    public string? TrabajoObservacion { get; set; }

    public string EstadoEquipo { get; set; } = "Bueno";

    // Precinto
    public string? PrecintoTipo { get; set; }
    public string? PrecintoJustificacion { get; set; }
    public string? PrecintoNumero { get; set; }
}
