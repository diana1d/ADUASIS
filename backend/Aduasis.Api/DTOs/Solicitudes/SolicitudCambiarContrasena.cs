namespace Aduasis.Api.DTOs.Solicitudes;

public class SolicitudCambiarContrasena
{
    public string ContrasenaActual { get; set; } = string.Empty;
    public string ContrasenaNueva { get; set; } = string.Empty;
}
