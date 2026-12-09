using Aduasis.Api.Modelos;

namespace Aduasis.Api.Interfaces;

public interface IRepositorioUbicaciones
{
    Task<IEnumerable<Edificio>> ObtenerEdificiosAsync(bool soloActivos = true);
    Task<Edificio?> ObtenerEdificioPorIdAsync(int id);
    Task<Edificio> AgregarEdificioAsync(Edificio edificio);
    Task ActualizarEdificioAsync(Edificio edificio);
    Task<bool> EliminarEdificioAsync(int id);

    Task<IEnumerable<Piso>> ObtenerPisosAsync(int? edificioId = null, bool soloActivos = true);
    Task<Piso?> ObtenerPisoPorIdAsync(int id);
    Task<Piso> AgregarPisoAsync(Piso piso);
    Task ActualizarPisoAsync(Piso piso);
    Task<bool> EliminarPisoAsync(int id);

    Task<IEnumerable<Area>> ObtenerAreasAsync(int? pisoId = null, bool soloActivos = true);
    Task<Area?> ObtenerAreaPorIdAsync(int id);
    Task<Area> AgregarAreaAsync(Area area);
    Task ActualizarAreaAsync(Area area);
    Task<bool> EliminarAreaAsync(int id);

    Task<IEnumerable<Espacio>> ObtenerEspaciosAsync(int? pisoId = null, bool soloActivos = true);
    Task<Espacio?> ObtenerEspacioPorIdAsync(int id);
    Task<Espacio> AgregarEspacioAsync(Espacio espacio);
    Task ActualizarEspacioAsync(Espacio espacio);
    Task<bool> EliminarEspacioAsync(int id);
}
