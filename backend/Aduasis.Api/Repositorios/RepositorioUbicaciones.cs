using Aduasis.Api.Datos;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;

namespace Aduasis.Api.Repositorios;

public class RepositorioUbicaciones : IRepositorioUbicaciones
{
    private readonly ContextoAduasis _contexto;

    public RepositorioUbicaciones(ContextoAduasis contexto)
    {
        _contexto = contexto;
    }

    // ── Edificios ────────────────────────────────────
    public async Task<IEnumerable<Edificio>> ObtenerEdificiosAsync(bool soloActivos = true)
    {
        var q = _contexto.Edificios.AsNoTracking();
        if (soloActivos) q = q.Where(e => e.Activo);
        return await q.OrderBy(e => e.Nombre).ToListAsync();
    }

    public async Task<Edificio?> ObtenerEdificioPorIdAsync(int id) => await _contexto.Edificios.FindAsync(id);

    public async Task<Edificio> AgregarEdificioAsync(Edificio edificio)
    { await _contexto.Edificios.AddAsync(edificio); await _contexto.SaveChangesAsync(); return edificio; }

    public async Task ActualizarEdificioAsync(Edificio edificio)
    { _contexto.Edificios.Update(edificio); await _contexto.SaveChangesAsync(); }

    public async Task<bool> EliminarEdificioAsync(int id)
    {
        var item = await _contexto.Edificios.FindAsync(id);
        if (item == null) return false;
        item.Activo = false; await _contexto.SaveChangesAsync(); return true;
    }

    // ── Pisos ────────────────────────────────────────
    public async Task<IEnumerable<Piso>> ObtenerPisosAsync(int? edificioId = null, bool soloActivos = true)
    {
        var q = _contexto.Pisos.Include(p => p.Edificio).AsNoTracking();
        if (soloActivos) q = q.Where(p => p.Activo);
        if (edificioId.HasValue) q = q.Where(p => p.EdificioId == edificioId.Value);
        return await q.OrderBy(p => p.Orden).ToListAsync();
    }

    public async Task<Piso?> ObtenerPisoPorIdAsync(int id) =>
        await _contexto.Pisos.Include(p => p.Edificio).FirstOrDefaultAsync(p => p.Id == id);

    public async Task<Piso> AgregarPisoAsync(Piso piso)
    { await _contexto.Pisos.AddAsync(piso); await _contexto.SaveChangesAsync(); return piso; }

    public async Task ActualizarPisoAsync(Piso piso)
    { _contexto.Pisos.Update(piso); await _contexto.SaveChangesAsync(); }

    public async Task<bool> EliminarPisoAsync(int id)
    {
        var item = await _contexto.Pisos.FindAsync(id);
        if (item == null) return false;
        item.Activo = false; await _contexto.SaveChangesAsync(); return true;
    }

    // ── Áreas ────────────────────────────────────────
    public async Task<IEnumerable<Area>> ObtenerAreasAsync(int? pisoId = null, bool soloActivos = true)
    {
        var q = _contexto.Areas.Include(a => a.Piso).ThenInclude(p => p.Edificio).AsNoTracking();
        if (soloActivos) q = q.Where(a => a.Activo);
        if (pisoId.HasValue) q = q.Where(a => a.PisoId == pisoId.Value);
        return await q.OrderBy(a => a.Nombre).ToListAsync();
    }

    public async Task<Area?> ObtenerAreaPorIdAsync(int id) =>
        await _contexto.Areas.Include(a => a.Piso).FirstOrDefaultAsync(a => a.Id == id);

    public async Task<Area> AgregarAreaAsync(Area area)
    { await _contexto.Areas.AddAsync(area); await _contexto.SaveChangesAsync(); return area; }

    public async Task ActualizarAreaAsync(Area area)
    { _contexto.Areas.Update(area); await _contexto.SaveChangesAsync(); }

    public async Task<bool> EliminarAreaAsync(int id)
    {
        var item = await _contexto.Areas.FindAsync(id);
        if (item == null) return false;
        item.Activo = false; await _contexto.SaveChangesAsync(); return true;
    }

    // ── Espacios ─────────────────────────────────────
    public async Task<IEnumerable<Espacio>> ObtenerEspaciosAsync(int? pisoId = null, bool soloActivos = true)
    {
        var q = _contexto.Espacios
            .Include(e => e.Piso).ThenInclude(p => p.Edificio)
            .Include(e => e.Area)
            .AsNoTracking();
        if (soloActivos) q = q.Where(e => e.Activo);
        if (pisoId.HasValue) q = q.Where(e => e.PisoId == pisoId.Value);
        return await q.OrderBy(e => e.Nombre).ToListAsync();
    }

    public async Task<Espacio?> ObtenerEspacioPorIdAsync(int id) =>
        await _contexto.Espacios.Include(e => e.Piso).FirstOrDefaultAsync(e => e.Id == id);

    public async Task<Espacio> AgregarEspacioAsync(Espacio espacio)
    { await _contexto.Espacios.AddAsync(espacio); await _contexto.SaveChangesAsync(); return espacio; }

    public async Task ActualizarEspacioAsync(Espacio espacio)
    { _contexto.Espacios.Update(espacio); await _contexto.SaveChangesAsync(); }

    public async Task<bool> EliminarEspacioAsync(int id)
    {
        var item = await _contexto.Espacios.FindAsync(id);
        if (item == null) return false;
        item.Activo = false; await _contexto.SaveChangesAsync(); return true;
    }
}
