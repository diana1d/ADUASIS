using Aduasis.Api.Modelos;

namespace Aduasis.Api.Interfaces;

public interface IRepositorioMantenimientos
{
    Task<IEnumerable<Mantenimiento>> ObtenerTodosAsync(int? anio = null, int? trimestre = null);
    Task<Mantenimiento?> ObtenerPorIdAsync(int id);
    Task<int> ObtenerSiguienteCorrelativoAsync(int anio);
    Task<Mantenimiento> CrearAsync(Mantenimiento mantenimiento);
    Task ActualizarAsync(Mantenimiento mantenimiento);
    Task<bool> EliminarAsync(int id);

    Task<MantenimientoDetalle> AgregarDetalleAsync(MantenimientoDetalle detalle);
    Task ActualizarDetalleAsync(MantenimientoDetalle detalle);
    Task<bool> EliminarDetalleAsync(int detalleId);
    Task<MantenimientoDetalle?> ObtenerDetallePorIdAsync(int detalleId);
}
