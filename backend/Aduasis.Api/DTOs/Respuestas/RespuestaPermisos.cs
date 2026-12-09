namespace Aduasis.Api.DTOs.Respuestas;

public class RespuestaPermisos
{
    public string Rol { get; set; } = string.Empty;
    public List<RespuestaPermisoModulo> Modulos { get; set; } = new();
}

public class RespuestaPermisoModulo
{
    public string Codigo { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string? Icono { get; set; }
    public string? Ruta { get; set; }
    public int Orden { get; set; }
    public bool PuedeVer { get; set; }
    public bool PuedeCrear { get; set; }
    public bool PuedeEditar { get; set; }
    public bool PuedeEliminar { get; set; }
}
