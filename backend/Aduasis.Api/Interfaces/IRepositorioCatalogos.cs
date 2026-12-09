using Aduasis.Api.Modelos;

namespace Aduasis.Api.Interfaces;

public interface IRepositorioCatalogos
{
    // Tipos de activo
    Task<IEnumerable<TipoActivo>> ObtenerTiposActivoAsync(bool soloActivos = true);
    Task<TipoActivo?> ObtenerTipoActivoPorIdAsync(int id);
    Task<TipoActivo> AgregarTipoActivoAsync(TipoActivo tipo);
    Task ActualizarTipoActivoAsync(TipoActivo tipo);
    Task<bool> EliminarTipoActivoAsync(int id);

    // Marcas
    Task<IEnumerable<Marca>> ObtenerMarcasAsync(bool soloActivos = true);
    Task<Marca?> ObtenerMarcaPorIdAsync(int id);
    Task<Marca> AgregarMarcaAsync(Marca marca);
    Task ActualizarMarcaAsync(Marca marca);
    Task<bool> EliminarMarcaAsync(int id);

    // Modelos
    Task<IEnumerable<ModeloActivo>> ObtenerModelosAsync(int? marcaId = null, bool soloActivos = true);
    Task<ModeloActivo?> ObtenerModeloPorIdAsync(int id);
    Task<ModeloActivo> AgregarModeloAsync(ModeloActivo modelo);
    Task ActualizarModeloAsync(ModeloActivo modelo);
    Task<bool> EliminarModeloAsync(int id);

    // Estados de activo
    Task<IEnumerable<EstadoActivo>> ObtenerEstadosActivoAsync(bool soloActivos = true);
    Task<EstadoActivo?> ObtenerEstadoActivoPorIdAsync(int id);
    Task<EstadoActivo> AgregarEstadoActivoAsync(EstadoActivo estado);
    Task ActualizarEstadoActivoAsync(EstadoActivo estado);
    Task<bool> EliminarEstadoActivoAsync(int id);
}
