using Aduasis.Api.Datos;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;

namespace Aduasis.Api.Repositorios;

public class RepositorioCatalogos : IRepositorioCatalogos
{
    private readonly ContextoAduasis _contexto;

    public RepositorioCatalogos(ContextoAduasis contexto)
    {
        _contexto = contexto;
    }

    // ── Tipos de activo ──────────────────────────────
    public async Task<IEnumerable<TipoActivo>> ObtenerTiposActivoAsync(bool soloActivos = true)
    {
        var q = _contexto.TiposActivo.AsNoTracking();
        if (soloActivos) q = q.Where(t => t.Activo);
        return await q.OrderBy(t => t.Nombre).ToListAsync();
    }

    public async Task<TipoActivo?> ObtenerTipoActivoPorIdAsync(int id) =>
        await _contexto.TiposActivo.FindAsync(id);

    public async Task<TipoActivo> AgregarTipoActivoAsync(TipoActivo tipo)
    {
        await _contexto.TiposActivo.AddAsync(tipo);
        await _contexto.SaveChangesAsync();
        return tipo;
    }

    public async Task ActualizarTipoActivoAsync(TipoActivo tipo)
    {
        _contexto.TiposActivo.Update(tipo);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarTipoActivoAsync(int id)
    {
        var item = await _contexto.TiposActivo.FindAsync(id);
        if (item == null) return false;
        item.Activo = false;
        await _contexto.SaveChangesAsync();
        return true;
    }

    // ── Marcas ───────────────────────────────────────
    public async Task<IEnumerable<Marca>> ObtenerMarcasAsync(bool soloActivos = true)
    {
        var q = _contexto.Marcas.AsNoTracking();
        if (soloActivos) q = q.Where(m => m.Activo);
        return await q.OrderBy(m => m.Nombre).ToListAsync();
    }

    public async Task<Marca?> ObtenerMarcaPorIdAsync(int id) =>
        await _contexto.Marcas.FindAsync(id);

    public async Task<Marca> AgregarMarcaAsync(Marca marca)
    {
        await _contexto.Marcas.AddAsync(marca);
        await _contexto.SaveChangesAsync();
        return marca;
    }

    public async Task ActualizarMarcaAsync(Marca marca)
    {
        _contexto.Marcas.Update(marca);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarMarcaAsync(int id)
    {
        var item = await _contexto.Marcas.FindAsync(id);
        if (item == null) return false;
        item.Activo = false;
        await _contexto.SaveChangesAsync();
        return true;
    }

    // ── Modelos ──────────────────────────────────────
    public async Task<IEnumerable<ModeloActivo>> ObtenerModelosAsync(int? marcaId = null, bool soloActivos = true)
    {
        var q = _contexto.ModelosActivo.Include(m => m.Marca).AsNoTracking();
        if (soloActivos) q = q.Where(m => m.Activo);
        if (marcaId.HasValue) q = q.Where(m => m.MarcaId == marcaId.Value);
        return await q.OrderBy(m => m.Nombre).ToListAsync();
    }

    public async Task<ModeloActivo?> ObtenerModeloPorIdAsync(int id) =>
        await _contexto.ModelosActivo.Include(m => m.Marca).FirstOrDefaultAsync(m => m.Id == id);

    public async Task<ModeloActivo> AgregarModeloAsync(ModeloActivo modelo)
    {
        await _contexto.ModelosActivo.AddAsync(modelo);
        await _contexto.SaveChangesAsync();
        return modelo;
    }

    public async Task ActualizarModeloAsync(ModeloActivo modelo)
    {
        _contexto.ModelosActivo.Update(modelo);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarModeloAsync(int id)
    {
        var item = await _contexto.ModelosActivo.FindAsync(id);
        if (item == null) return false;
        item.Activo = false;
        await _contexto.SaveChangesAsync();
        return true;
    }

    // ── Estados de activo ────────────────────────────
    public async Task<IEnumerable<EstadoActivo>> ObtenerEstadosActivoAsync(bool soloActivos = true)
    {
        var q = _contexto.EstadosActivo.AsNoTracking();
        if (soloActivos) q = q.Where(e => e.Activo);
        return await q.OrderBy(e => e.Nombre).ToListAsync();
    }

    public async Task<EstadoActivo?> ObtenerEstadoActivoPorIdAsync(int id) =>
        await _contexto.EstadosActivo.FindAsync(id);

    public async Task<EstadoActivo> AgregarEstadoActivoAsync(EstadoActivo estado)
    {
        await _contexto.EstadosActivo.AddAsync(estado);
        await _contexto.SaveChangesAsync();
        return estado;
    }

    public async Task ActualizarEstadoActivoAsync(EstadoActivo estado)
    {
        _contexto.EstadosActivo.Update(estado);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarEstadoActivoAsync(int id)
    {
        var item = await _contexto.EstadosActivo.FindAsync(id);
        if (item == null) return false;
        item.Activo = false;
        await _contexto.SaveChangesAsync();
        return true;
    }
}
