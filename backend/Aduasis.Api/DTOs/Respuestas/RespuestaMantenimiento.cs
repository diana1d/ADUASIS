namespace Aduasis.Api.DTOs.Respuestas;

public class RespuestaMantenimiento
{
    public int Id { get; set; }
    public int NumeroCorrelativo { get; set; }
    public int Trimestre { get; set; }
    public int Anio { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly? FechaFin { get; set; }
    public string Lugar { get; set; } = string.Empty;
    public string AreaOrganizacional { get; set; } = string.Empty;
    public string? Observaciones { get; set; }
    public string RegistradoPor { get; set; } = string.Empty;
    public int TotalActivos { get; set; }
    public DateTime CreadoEn { get; set; }
    public List<RespuestaMantenimientoDetalle> Detalles { get; set; } = [];
}

public class RespuestaMantenimientoDetalle
{
    public int Id { get; set; }
    public int NumeroFila { get; set; }
    public DateOnly Fecha { get; set; }

    // Activo
    public int ActivoId { get; set; }
    public string CodigoActivo { get; set; } = string.Empty;
    public string NombreDescriptivo { get; set; } = string.Empty;
    public string TipoActivo { get; set; } = string.Empty;
    public string? ResponsableActivo { get; set; }

    // Trabajos
    public bool TrabajoLg { get; set; }
    public bool TrabajoCp { get; set; }
    public bool TrabajoMc { get; set; }
    public bool TrabajoAs { get; set; }
    public bool TrabajoDs { get; set; }
    public bool TrabajoEd { get; set; }
    public string? TrabajoObservacion { get; set; }

    public string EstadoEquipo { get; set; } = string.Empty;

    // Precinto
    public string? PrecintoTipo { get; set; }
    public string? PrecintoJustificacion { get; set; }
    public string? PrecintoNumero { get; set; }
}
