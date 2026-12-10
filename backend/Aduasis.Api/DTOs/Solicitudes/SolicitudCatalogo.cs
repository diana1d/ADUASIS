namespace Aduasis.Api.DTOs.Solicitudes;

/// <summary>
/// DTO genérico para crear o actualizar entradas de catálogos simples
/// (tipos de activo, marcas, estados). Evita exponer el modelo interno
/// directamente en los endpoints.
/// </summary>
public class SolicitudCatalogo
{
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; } = true;
}

public class SolicitudCatalogoModelo
{
    public int MarcaId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool Activo { get; set; } = true;
}

public class SolicitudCatalogoUbicacion
{
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; } = true;
}

public class SolicitudCatalogoPiso
{
    public int EdificioId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;
}

public class SolicitudCatalogoArea
{
    public int PisoId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; } = true;
}

public class SolicitudCatalogoEspacio
{
    public int PisoId { get; set; }
    public int? AreaId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public bool Activo { get; set; } = true;
}
