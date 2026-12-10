namespace Aduasis.Api.DTOs.Solicitudes;

public class SolicitudActualizarConfiguracion
{
    public string Valor { get; set; } = string.Empty;
}

public class SolicitudActualizarPermisosRol
{
    public int RolId { get; set; }
    public int ModuloId { get; set; }
    public bool PuedeVer { get; set; }
    public bool PuedeCrear { get; set; }
    public bool PuedeEditar { get; set; }
    public bool PuedeEliminar { get; set; }
}

public class SolicitudCambiarContrasenaPropia
{
    public string ContrasenaActual { get; set; } = string.Empty;
    public string NuevaContrasena { get; set; } = string.Empty;
}
