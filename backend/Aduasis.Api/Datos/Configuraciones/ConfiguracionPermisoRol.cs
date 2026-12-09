using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Aduasis.Api.Datos.Configuraciones;

/// <summary>
/// Roles:    1=Administrador  2=Funcionario  3=Pasante
/// Módulos:  1=Panel  2=Activos  3=Ubicaciones  4=Mantenimientos
///           5=Tickets  6=Visualización3D  7=Reportes  8=Usuarios  9=Configuración  10=Catálogos
/// </summary>
public class ConfiguracionPermisoRol : IEntityTypeConfiguration<PermisoRol>
{
    public void Configure(EntityTypeBuilder<PermisoRol> builder)
    {
        builder.ToTable("permisos_rol");

        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("id");
        builder.Property(p => p.RolId).HasColumnName("rol_id");
        builder.Property(p => p.ModuloId).HasColumnName("modulo_id");
        builder.Property(p => p.PuedeVer).HasColumnName("puede_ver").HasDefaultValue(false);
        builder.Property(p => p.PuedeCrear).HasColumnName("puede_crear").HasDefaultValue(false);
        builder.Property(p => p.PuedeEditar).HasColumnName("puede_editar").HasDefaultValue(false);
        builder.Property(p => p.PuedeEliminar).HasColumnName("puede_eliminar").HasDefaultValue(false);

        builder.HasIndex(p => new { p.RolId, p.ModuloId }).IsUnique();

        builder.HasOne(p => p.Rol)
            .WithMany(r => r.PermisosRol)
            .HasForeignKey(p => p.RolId);

        builder.HasOne(p => p.Modulo)
            .WithMany(m => m.PermisosRol)
            .HasForeignKey(p => p.ModuloId);

        // ─────────────────────────────────────────────────────────────
        // ROL 1 — ADMINISTRADOR: acceso completo a todo
        // ─────────────────────────────────────────────────────────────
        builder.HasData(
            new PermisoRol { Id =  1, RolId = 1, ModuloId = 1, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  2, RolId = 1, ModuloId = 2, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  3, RolId = 1, ModuloId = 3, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  4, RolId = 1, ModuloId = 4, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  5, RolId = 1, ModuloId = 5, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  6, RolId = 1, ModuloId = 6, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  7, RolId = 1, ModuloId = 7, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  8, RolId = 1, ModuloId = 8, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id =  9, RolId = 1, ModuloId = 9, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },
            new PermisoRol { Id = 21, RolId = 1, ModuloId = 10, PuedeVer = true, PuedeCrear = true, PuedeEditar = true, PuedeEliminar = true },

            // ─────────────────────────────────────────────────────────
            // ROL 3 — PASANTE (técnico de soporte): acceso técnico
            // Panel, Activos, Ubicaciones, Mantenimientos, Tickets,
            // Visualización 3D, Reportes
            // ─────────────────────────────────────────────────────────
            new PermisoRol { Id = 10, RolId = 3, ModuloId = 1, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 11, RolId = 3, ModuloId = 2, PuedeVer = true,  PuedeCrear = false, PuedeEditar = true,  PuedeEliminar = false },
            new PermisoRol { Id = 12, RolId = 3, ModuloId = 3, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 13, RolId = 3, ModuloId = 4, PuedeVer = true,  PuedeCrear = true,  PuedeEditar = true,  PuedeEliminar = false },
            new PermisoRol { Id = 14, RolId = 3, ModuloId = 5, PuedeVer = true,  PuedeCrear = true,  PuedeEditar = true,  PuedeEliminar = false },
            new PermisoRol { Id = 15, RolId = 3, ModuloId = 6, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 16, RolId = 3, ModuloId = 7, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },

            // ─────────────────────────────────────────────────────────
            // ROL 2 — FUNCIONARIO (usuario final): solo tickets + ubicaciones
            // ─────────────────────────────────────────────────────────
            new PermisoRol { Id = 17, RolId = 2, ModuloId = 1, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 18, RolId = 2, ModuloId = 3, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 19, RolId = 2, ModuloId = 5, PuedeVer = true,  PuedeCrear = true,  PuedeEditar = false, PuedeEliminar = false },
            new PermisoRol { Id = 20, RolId = 2, ModuloId = 6, PuedeVer = true,  PuedeCrear = false, PuedeEditar = false, PuedeEliminar = false }
        );
    }
}
