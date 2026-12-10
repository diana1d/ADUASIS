namespace Aduasis.Api.DTOs.Respuestas;

public class RespuestaConfiguracion
{
    public int Id { get; set; }
    public string Clave { get; set; } = string.Empty;
    public string Valor { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public string Grupo { get; set; } = string.Empty;
}

public class RespuestaPermisoRol
{
    public int Id { get; set; }
    public int RolId { get; set; }
    public string NombreRol { get; set; } = string.Empty;
    public int ModuloId { get; set; }
    public string NombreModulo { get; set; } = string.Empty;
    public string CodigoModulo { get; set; } = string.Empty;
    public bool PuedeVer { get; set; }
    public bool PuedeCrear { get; set; }
    public bool PuedeEditar { get; set; }
    public bool PuedeEliminar { get; set; }
}
