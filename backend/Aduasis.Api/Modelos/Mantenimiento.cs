namespace Aduasis.Api.Modelos;

/// <summary>
/// Sesión de mantenimiento preventivo trimestral.
/// Corresponde al encabezado del formulario R-472.
/// Agrupa varios activos atendidos en el mismo período.
/// </summary>
public class Mantenimiento
{
    public int Id { get; set; }

    /// <summary>
    /// Número correlativo dentro del año: 1, 2, 3, ...
    /// Se genera automáticamente por el sistema.
    /// </summary>
    public int NumeroCorrelativo { get; set; }

    /// <summary>Trimestre al que corresponde: 1, 2, 3 o 4.</summary>
    public int Trimestre { get; set; }

    public int Anio { get; set; }

    public DateOnly FechaInicio { get; set; }

    public DateOnly? FechaFin { get; set; }

    /// <summary>Lugar físico. Ej: La Paz</summary>
    public string Lugar { get; set; } = "La Paz";

    /// <summary>Área organizacional editable. Ej: GRLPZ/ILP</summary>
    public string AreaOrganizacional { get; set; } = string.Empty;

    public string? Observaciones { get; set; }

    public int RegistradoPorId { get; set; }

    public DateTime CreadoEn { get; set; } = DateTime.UtcNow;

    // Navegación
    public Usuario RegistradoPor { get; set; } = null!;
    public ICollection<MantenimientoDetalle> Detalles { get; set; } = [];
}
