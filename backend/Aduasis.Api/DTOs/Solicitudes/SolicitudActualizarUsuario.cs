namespace Aduasis.Api.DTOs.Solicitudes;

public class SolicitudActualizarUsuario
{
    public string Nombre { get; set; } = string.Empty;
    public string Apellido { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public int RolId { get; set; }
    public bool Activo { get; set; }
}
