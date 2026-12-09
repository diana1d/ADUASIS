using Aduasis.Api.Datos;
using Aduasis.Api.DTOs.Respuestas;
using Aduasis.Api.DTOs.Solicitudes;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;

namespace Aduasis.Api.Servicios;

public class ServicioUsuarios : IServicioUsuarios
{
    private readonly ContextoAduasis _contexto;

    public ServicioUsuarios(ContextoAduasis contexto)
    {
        _contexto = contexto;
    }

    public async Task<IEnumerable<RespuestaUsuario>> ListarAsync()
    {
        var usuarios = await _contexto.Usuarios
            .Include(u => u.Rol)
            .OrderBy(u => u.Apellido)
            .ThenBy(u => u.Nombre)
            .ToListAsync();

        return usuarios.Select(MapearRespuesta);
    }

    public async Task<RespuestaUsuario?> ObtenerPorIdAsync(int id)
    {
        var usuario = await _contexto.Usuarios
            .Include(u => u.Rol)
            .FirstOrDefaultAsync(u => u.Id == id);

        return usuario == null ? null : MapearRespuesta(usuario);
    }

    public async Task<RespuestaUsuario> CrearAsync(SolicitudCrearUsuario solicitud)
    {
        // Verificar que el correo y nombre de usuario no existan
        var existeCorreo = await _contexto.Usuarios
            .AnyAsync(u => u.Correo == solicitud.Correo.ToLower());
        if (existeCorreo)
            throw new InvalidOperationException("Ya existe un usuario con ese correo.");

        var existeNombreUsuario = await _contexto.Usuarios
            .AnyAsync(u => u.NombreUsuario == solicitud.NombreUsuario.ToLower());
        if (existeNombreUsuario)
            throw new InvalidOperationException("Ya existe un usuario con ese nombre de usuario.");

        var rolExiste = await _contexto.Roles.AnyAsync(r => r.Id == solicitud.RolId && r.Activo);
        if (!rolExiste)
            throw new InvalidOperationException("El rol especificado no existe.");

        var usuario = new Usuario
        {
            Nombre         = solicitud.Nombre.Trim(),
            Apellido       = solicitud.Apellido.Trim(),
            Correo         = solicitud.Correo.ToLower().Trim(),
            NombreUsuario  = solicitud.NombreUsuario.ToLower().Trim(),
            HashContrasena = BCrypt.Net.BCrypt.HashPassword(solicitud.Contrasena),
            RolId          = solicitud.RolId,
            Activo         = true,
            CreadoEn       = DateTime.UtcNow,
            ActualizadoEn  = DateTime.UtcNow
        };

        _contexto.Usuarios.Add(usuario);
        await _contexto.SaveChangesAsync();

        // Recargar con el rol para la respuesta
        await _contexto.Entry(usuario).Reference(u => u.Rol).LoadAsync();
        return MapearRespuesta(usuario);
    }

    public async Task<RespuestaUsuario> ActualizarAsync(int id, SolicitudActualizarUsuario solicitud)
    {
        var usuario = await _contexto.Usuarios
            .Include(u => u.Rol)
            .FirstOrDefaultAsync(u => u.Id == id)
            ?? throw new KeyNotFoundException("Usuario no encontrado.");

        // Verificar que el correo no esté en uso por otro usuario
        var correoDuplicado = await _contexto.Usuarios
            .AnyAsync(u => u.Correo == solicitud.Correo.ToLower() && u.Id != id);
        if (correoDuplicado)
            throw new InvalidOperationException("Ya existe un usuario con ese correo.");

        var rolExiste = await _contexto.Roles.AnyAsync(r => r.Id == solicitud.RolId && r.Activo);
        if (!rolExiste)
            throw new InvalidOperationException("El rol especificado no existe.");

        usuario.Nombre        = solicitud.Nombre.Trim();
        usuario.Apellido      = solicitud.Apellido.Trim();
        usuario.Correo        = solicitud.Correo.ToLower().Trim();
        usuario.RolId         = solicitud.RolId;
        usuario.Activo        = solicitud.Activo;
        usuario.ActualizadoEn = DateTime.UtcNow;

        await _contexto.SaveChangesAsync();
        await _contexto.Entry(usuario).Reference(u => u.Rol).LoadAsync();
        return MapearRespuesta(usuario);
    }

    public async Task CambiarContrasenaAsync(int id, SolicitudCambiarContrasena solicitud)
    {
        var usuario = await _contexto.Usuarios.FindAsync(id)
            ?? throw new KeyNotFoundException("Usuario no encontrado.");

        if (!BCrypt.Net.BCrypt.Verify(solicitud.ContrasenaActual, usuario.HashContrasena))
            throw new UnauthorizedAccessException("La contraseña actual es incorrecta.");

        usuario.HashContrasena = BCrypt.Net.BCrypt.HashPassword(solicitud.ContrasenaNueva);
        usuario.ActualizadoEn  = DateTime.UtcNow;

        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarAsync(int id)
    {
        var usuario = await _contexto.Usuarios.FindAsync(id);
        if (usuario == null) return false;

        // Desactivar en lugar de eliminar para preservar integridad referencial
        usuario.Activo        = false;
        usuario.ActualizadoEn = DateTime.UtcNow;
        await _contexto.SaveChangesAsync();
        return true;
    }

    private static RespuestaUsuario MapearRespuesta(Usuario u) => new()
    {
        Id             = u.Id,
        Nombre         = u.Nombre,
        Apellido       = u.Apellido,
        NombreCompleto = $"{u.Nombre} {u.Apellido}",
        Correo         = u.Correo,
        NombreUsuario  = u.NombreUsuario,
        Rol            = u.Rol?.Nombre ?? string.Empty,
        RolId          = u.RolId,
        Activo         = u.Activo,
        UltimoAcceso   = u.UltimoAcceso,
        CreadoEn       = u.CreadoEn
    };
}
