using Aduasis.Api.DTOs.Respuestas;
using Aduasis.Api.DTOs.Solicitudes;

namespace Aduasis.Api.Interfaces;

public interface IServicioUsuarios
{
    Task<IEnumerable<RespuestaUsuario>> ListarAsync();
    Task<RespuestaUsuario?> ObtenerPorIdAsync(int id);
    Task<RespuestaUsuario> CrearAsync(SolicitudCrearUsuario solicitud);
    Task<RespuestaUsuario> ActualizarAsync(int id, SolicitudActualizarUsuario solicitud);
    Task CambiarContrasenaAsync(int id, SolicitudCambiarContrasena solicitud);
    Task<bool> EliminarAsync(int id);
}
