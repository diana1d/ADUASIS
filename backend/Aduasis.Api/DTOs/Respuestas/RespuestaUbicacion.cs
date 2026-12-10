namespace Aduasis.Api.DTOs.Respuestas;

/// <summary>
/// DTOs de respuesta para ubicaciones.
/// Evitan referencias circulares al serializar entidades con navegación bidireccional.
/// </summary>

public class RespuestaEdificio
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; }
}

public class RespuestaPiso
{
    public int Id { get; set; }
    public int EdificioId { get; set; }
    public string NombreEdificio { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public int Orden { get; set; }
    public bool Activo { get; set; }
}

public class RespuestaArea
{
    public int Id { get; set; }
    public int PisoId { get; set; }
    public string NombrePiso { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; }
}

public class RespuestaEspacio
{
    public int Id { get; set; }
    public int PisoId { get; set; }
    public string NombrePiso { get; set; } = string.Empty;
    public int? AreaId { get; set; }
    public string? AreaNombre { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; }
}
