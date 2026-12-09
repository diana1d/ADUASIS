namespace Aduasis.Api.Modelos;

/// <summary>
/// Detalle de un activo dentro de una sesión de mantenimiento.
/// Una fila = una fila del formulario R-472 y R-473.
/// </summary>
public class MantenimientoDetalle
{
    public int Id { get; set; }

    public int MantenimientoId { get; set; }

    public int ActivoId { get; set; }

    public DateOnly Fecha { get; set; }

    /// <summary>Número de fila dentro de la planilla (1, 2, 3...)</summary>
    public int NumeroFila { get; set; }

    // ── Trabajos realizados (checkboxes R-472) ───────────────────────────────

    /// <summary>LG: Limpieza general</summary>
    public bool TrabajoLg { get; set; } = false;

    /// <summary>CP: Cambio de pasta</summary>
    public bool TrabajoCp { get; set; } = false;

    /// <summary>MC: Mantenimiento correctivo</summary>
    public bool TrabajoMc { get; set; } = false;

    /// <summary>AS: Actualización o instalación de software</summary>
    public bool TrabajoAs { get; set; } = false;

    /// <summary>DS: Desinstalación de programas y dispositivos innecesarios</summary>
    public bool TrabajoDs { get; set; } = false;

    /// <summary>ED: Espacio en disco</summary>
    public bool TrabajoEd { get; set; } = false;

    /// <summary>Texto libre adicional para detallar el trabajo realizado.</summary>
    public string? TrabajoObservacion { get; set; }

    /// <summary>Estado del equipo: Bueno, Regular o Malo.</summary>
    public string EstadoEquipo { get; set; } = "Bueno";

    // ── Precinto de seguridad (R-473) ────────────────────────────────────────

    /// <summary>Tipo de precinto: PM (Metálico) o PA (Adhesivo). Null si no aplica.</summary>
    public string? PrecintoTipo { get; set; }

    /// <summary>
    /// Justificación del precinto:
    /// N=Nuevo, S=Soporte Técnico, M=Mantenimiento, V=Valoración Técnica.
    /// </summary>
    public string? PrecintoJustificacion { get; set; }

    /// <summary>Número físico del precinto. Ej: 3-00402</summary>
    public string? PrecintoNumero { get; set; }

    // Navegación
    public Mantenimiento Mantenimiento { get; set; } = null!;
    public Activo Activo { get; set; } = null!;
}
