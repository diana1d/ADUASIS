namespace Aduasis.Api.Modelos;

/// <summary>
/// Parámetros configurables del sistema almacenados como clave/valor.
/// Permite modificar valores globales sin tocar el código ni la BD directamente.
/// </summary>
public class ConfiguracionSistema
{
    public int Id { get; set; }

    /// <summary>Clave única del parámetro. Ej: "institucion_nombre"</summary>
    public string Clave { get; set; } = string.Empty;

    /// <summary>Valor actual del parámetro.</summary>
    public string Valor { get; set; } = string.Empty;

    /// <summary>Descripción legible para mostrar en la interfaz.</summary>
    public string Descripcion { get; set; } = string.Empty;

    /// <summary>Grupo visual para agrupar parámetros en la interfaz.</summary>
    public string Grupo { get; set; } = string.Empty;
}
