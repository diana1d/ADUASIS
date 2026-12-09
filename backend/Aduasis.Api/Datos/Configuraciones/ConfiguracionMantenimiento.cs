using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Aduasis.Api.Datos.Configuraciones;

public class ConfiguracionMantenimiento : IEntityTypeConfiguration<Mantenimiento>
{
    public void Configure(EntityTypeBuilder<Mantenimiento> builder)
    {
        builder.ToTable("mantenimientos");

        builder.HasKey(m => m.Id);
        builder.Property(m => m.Id).HasColumnName("id").UseIdentityColumn();

        builder.Property(m => m.NumeroCorrelativo).HasColumnName("numero_correlativo").IsRequired();
        builder.Property(m => m.Trimestre).HasColumnName("trimestre").IsRequired();
        builder.Property(m => m.Anio).HasColumnName("anio").IsRequired();
        builder.Property(m => m.FechaInicio).HasColumnName("fecha_inicio").IsRequired();
        builder.Property(m => m.FechaFin).HasColumnName("fecha_fin");
        builder.Property(m => m.Lugar).HasColumnName("lugar").HasMaxLength(100).IsRequired();
        builder.Property(m => m.AreaOrganizacional).HasColumnName("area_organizacional").HasMaxLength(100).IsRequired();
        builder.Property(m => m.Observaciones).HasColumnName("observaciones");
        builder.Property(m => m.RegistradoPorId).HasColumnName("registrado_por_id").IsRequired();
        builder.Property(m => m.CreadoEn).HasColumnName("creado_en").IsRequired();

        // Un número correlativo único por año
        builder.HasIndex(m => new { m.Anio, m.NumeroCorrelativo })
               .IsUnique()
               .HasDatabaseName("idx_mantenimientos_anio_correlativo");

        // Relaciones
        builder.HasOne(m => m.RegistradoPor)
               .WithMany()
               .HasForeignKey(m => m.RegistradoPorId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(m => m.Detalles)
               .WithOne(d => d.Mantenimiento)
               .HasForeignKey(d => d.MantenimientoId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
