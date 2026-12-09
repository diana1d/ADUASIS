using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Aduasis.Api.Datos.Configuraciones;

public class ConfiguracionModulo : IEntityTypeConfiguration<Modulo>
{
    public void Configure(EntityTypeBuilder<Modulo> builder)
    {
        builder.ToTable("modulos");

        builder.HasKey(m => m.Id);
        builder.Property(m => m.Id).HasColumnName("id");
        builder.Property(m => m.Codigo).HasColumnName("codigo").HasMaxLength(50).IsRequired();
        builder.Property(m => m.Nombre).HasColumnName("nombre").HasMaxLength(100).IsRequired();
        builder.Property(m => m.Descripcion).HasColumnName("descripcion").HasMaxLength(200);
        builder.Property(m => m.Icono).HasColumnName("icono").HasMaxLength(50);
        builder.Property(m => m.Ruta).HasColumnName("ruta").HasMaxLength(100);
        builder.Property(m => m.Orden).HasColumnName("orden").HasDefaultValue(0);
        builder.Property(m => m.Activo).HasColumnName("activo").HasDefaultValue(true);

        builder.HasIndex(m => m.Codigo).IsUnique();

        // Seed de módulos del sistema
        builder.HasData(
            new Modulo { Id = 1, Codigo = "panel",          Nombre = "Panel",           Icono = "bi-speedometer2",      Ruta = "/panel",          Orden = 1,  Activo = true },
            new Modulo { Id = 2, Codigo = "activos",         Nombre = "Activos",          Icono = "bi-pc-display",        Ruta = "/activos",         Orden = 2,  Activo = true },
            new Modulo { Id = 3, Codigo = "ubicaciones",     Nombre = "Ubicaciones",      Icono = "bi-geo-alt",           Ruta = "/ubicaciones",     Orden = 3,  Activo = true },
            new Modulo { Id = 4, Codigo = "mantenimientos",  Nombre = "Mantenimientos",   Icono = "bi-tools",             Ruta = "/mantenimientos",  Orden = 4,  Activo = true },
            new Modulo { Id = 5, Codigo = "tickets",         Nombre = "Tickets",          Icono = "bi-ticket-perforated", Ruta = "/tickets",         Orden = 5,  Activo = true },
            new Modulo { Id = 6, Codigo = "visualizacion3d", Nombre = "Visualización 3D", Icono = "bi-box",               Ruta = "/visualizacion",   Orden = 6,  Activo = true },
            new Modulo { Id = 7, Codigo = "reportes",        Nombre = "Reportes",         Icono = "bi-bar-chart",         Ruta = "/reportes",        Orden = 7,  Activo = true },
            new Modulo { Id = 8, Codigo = "usuarios",        Nombre = "Usuarios",         Icono = "bi-people",            Ruta = "/usuarios",        Orden = 8,  Activo = true },
            new Modulo { Id = 9, Codigo = "configuracion",   Nombre = "Configuración",    Icono = "bi-gear",              Ruta = "/configuracion",   Orden = 9,  Activo = true },
            new Modulo { Id = 10, Codigo = "catalogos",       Nombre = "Catálogos",        Icono = "bi-journal-bookmark",  Ruta = "/catalogos",       Orden = 10, Activo = true }
        );
    }
}
