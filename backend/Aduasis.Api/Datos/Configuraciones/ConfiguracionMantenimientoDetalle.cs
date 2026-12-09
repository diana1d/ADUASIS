using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Aduasis.Api.Datos.Configuraciones;

public class ConfiguracionMantenimientoDetalle : IEntityTypeConfiguration<MantenimientoDetalle>
{
    public void Configure(EntityTypeBuilder<MantenimientoDetalle> builder)
    {
        builder.ToTable("mantenimiento_detalle");

        builder.HasKey(d => d.Id);
        builder.Property(d => d.Id).HasColumnName("id").UseIdentityColumn();

        builder.Property(d => d.MantenimientoId).HasColumnName("mantenimiento_id").IsRequired();
        builder.Property(d => d.ActivoId).HasColumnName("activo_id").IsRequired();
        builder.Property(d => d.Fecha).HasColumnName("fecha").IsRequired();
        builder.Property(d => d.NumeroFila).HasColumnName("numero_fila").IsRequired();

        // Trabajos realizados
        builder.Property(d => d.TrabajoLg).HasColumnName("trabajo_lg").IsRequired();
        builder.Property(d => d.TrabajoCp).HasColumnName("trabajo_cp").IsRequired();
        builder.Property(d => d.TrabajoMc).HasColumnName("trabajo_mc").IsRequired();
        builder.Property(d => d.TrabajoAs).HasColumnName("trabajo_as").IsRequired();
        builder.Property(d => d.TrabajoDs).HasColumnName("trabajo_ds").IsRequired();
        builder.Property(d => d.TrabajoEd).HasColumnName("trabajo_ed").IsRequired();
        builder.Property(d => d.TrabajoObservacion).HasColumnName("trabajo_observacion");

        // Estado del equipo
        builder.Property(d => d.EstadoEquipo).HasColumnName("estado_equipo").HasMaxLength(10).IsRequired();

        // Precinto
        builder.Property(d => d.PrecintoTipo).HasColumnName("precinto_tipo").HasMaxLength(2);
        builder.Property(d => d.PrecintoJustificacion).HasColumnName("precinto_justificacion").HasMaxLength(1);
        builder.Property(d => d.PrecintoNumero).HasColumnName("precinto_numero").HasMaxLength(30);

        // Relación con Activo
        builder.HasOne(d => d.Activo)
               .WithMany()
               .HasForeignKey(d => d.ActivoId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(d => d.MantenimientoId)
               .HasDatabaseName("idx_mantenimiento_detalle_mantenimiento_id");

        builder.HasIndex(d => d.ActivoId)
               .HasDatabaseName("idx_mantenimiento_detalle_activo_id");
    }
}
