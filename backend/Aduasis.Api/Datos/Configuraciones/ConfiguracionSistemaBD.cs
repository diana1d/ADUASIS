using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Aduasis.Api.Datos.Configuraciones;

public class ConfiguracionSistemaBD : IEntityTypeConfiguration<ConfiguracionSistema>
{
    public void Configure(EntityTypeBuilder<ConfiguracionSistema> builder)
    {
        builder.ToTable("configuracion_sistema");

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id).HasColumnName("id").UseIdentityColumn();
        builder.Property(c => c.Clave).HasColumnName("clave").HasMaxLength(100).IsRequired();
        builder.Property(c => c.Valor).HasColumnName("valor").HasMaxLength(500).IsRequired();
        builder.Property(c => c.Descripcion).HasColumnName("descripcion").HasMaxLength(200).IsRequired();
        builder.Property(c => c.Grupo).HasColumnName("grupo").HasMaxLength(50).IsRequired();

        builder.HasIndex(c => c.Clave).IsUnique().HasDatabaseName("idx_configuracion_sistema_clave");

        // Seed de valores iniciales
        builder.HasData(
            new ConfiguracionSistema { Id = 1, Clave = "institucion_nombre",     Valor = "Aduana Nacional",                          Descripcion = "Nombre de la institución",             Grupo = "Institución" },
            new ConfiguracionSistema { Id = 2, Clave = "institucion_sigla",      Valor = "AN",                                       Descripcion = "Sigla de la institución",               Grupo = "Institución" },
            new ConfiguracionSistema { Id = 3, Clave = "institucion_regional",   Valor = "Gerencia Regional La Paz",                 Descripcion = "Nombre de la regional",                 Grupo = "Institución" },
            new ConfiguracionSistema { Id = 4, Clave = "institucion_direccion",  Valor = "La Paz, Bolivia",                          Descripcion = "Dirección de la institución",           Grupo = "Institución" },
            new ConfiguracionSistema { Id = 5, Clave = "lugar_default",          Valor = "La Paz",                                   Descripcion = "Lugar por defecto en planillas",        Grupo = "Planillas" },
            new ConfiguracionSistema { Id = 6, Clave = "area_org_default",       Valor = "GRLPZ/ILP",                                Descripcion = "Área organizacional por defecto",       Grupo = "Planillas" },
            new ConfiguracionSistema { Id = 7, Clave = "trimestre_actual",       Valor = "1",                                        Descripcion = "Trimestre actual (1-4)",                Grupo = "Planillas" },
            new ConfiguracionSistema { Id = 8, Clave = "anio_actual",            Valor = "2026",                                     Descripcion = "Año actual",                            Grupo = "Planillas" },
            new ConfiguracionSistema { Id = 9, Clave = "sistema_nombre",         Valor = "ADUASIS",                                  Descripcion = "Nombre del sistema",                    Grupo = "Sistema" },
            new ConfiguracionSistema { Id = 10, Clave = "sistema_version",       Valor = "1.0.0",                                    Descripcion = "Versión del sistema",                   Grupo = "Sistema" }
        );
    }
}
