using Aduasis.Api.Datos;
using Aduasis.Api.Interfaces;
using Aduasis.Api.Modelos;
using Microsoft.EntityFrameworkCore;

namespace Aduasis.Api.Repositorios;

public class RepositorioMantenimientos : IRepositorioMantenimientos
{
    private readonly ContextoAduasis _contexto;

    public RepositorioMantenimientos(ContextoAduasis contexto)
    {
        _contexto = contexto;
    }

    public async Task<IEnumerable<Mantenimiento>> ObtenerTodosAsync(int? anio = null, int? trimestre = null)
    {
        var q = _contexto.Mantenimientos
            .Include(m => m.RegistradoPor)
            .Include(m => m.Detalles)
            .AsNoTracking();

        if (anio.HasValue) q = q.Where(m => m.Anio == anio.Value);
        if (trimestre.HasValue) q = q.Where(m => m.Trimestre == trimestre.Value);

        return await q.OrderByDescending(m => m.Anio)
                      .ThenByDescending(m => m.NumeroCorrelativo)
                      .ToListAsync();
    }

    public async Task<Mantenimiento?> ObtenerPorIdAsync(int id)
    {
        return await _contexto.Mantenimientos
            .Include(m => m.RegistradoPor)
            .Include(m => m.Detalles)
                .ThenInclude(d => d.Activo)
                    .ThenInclude(a => a.TipoActivo)
            .Include(m => m.Detalles)
                .ThenInclude(d => d.Activo)
                    .ThenInclude(a => a.UsuarioAsignado)
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<int> ObtenerSiguienteCorrelativoAsync(int anio)
    {
        var ultimo = await _contexto.Mantenimientos
            .Where(m => m.Anio == anio)
            .MaxAsync(m => (int?)m.NumeroCorrelativo) ?? 0;
        return ultimo + 1;
    }

    public async Task<Mantenimiento> CrearAsync(Mantenimiento mantenimiento)
    {
        await _contexto.Mantenimientos.AddAsync(mantenimiento);
        await _contexto.SaveChangesAsync();
        return mantenimiento;
    }

    public async Task ActualizarAsync(Mantenimiento mantenimiento)
    {
        _contexto.Mantenimientos.Update(mantenimiento);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarAsync(int id)
    {
        var item = await _contexto.Mantenimientos.FindAsync(id);
        if (item is null) return false;
        _contexto.Mantenimientos.Remove(item);
        await _contexto.SaveChangesAsync();
        return true;
    }

    public async Task<MantenimientoDetalle> AgregarDetalleAsync(MantenimientoDetalle detalle)
    {
        await _contexto.MantenimientoDetalles.AddAsync(detalle);
        await _contexto.SaveChangesAsync();
        return detalle;
    }

    public async Task ActualizarDetalleAsync(MantenimientoDetalle detalle)
    {
        _contexto.MantenimientoDetalles.Update(detalle);
        await _contexto.SaveChangesAsync();
    }

    public async Task<bool> EliminarDetalleAsync(int detalleId)
    {
        var item = await _contexto.MantenimientoDetalles.FindAsync(detalleId);
        if (item is null) return false;
        _contexto.MantenimientoDetalles.Remove(item);
        await _contexto.SaveChangesAsync();
        return true;
    }

    public async Task<MantenimientoDetalle?> ObtenerDetallePorIdAsync(int detalleId)
    {
        return await _contexto.MantenimientoDetalles
            .Include(d => d.Activo).ThenInclude(a => a.TipoActivo)
            .Include(d => d.Activo).ThenInclude(a => a.UsuarioAsignado)
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.Id == detalleId);
    }
}
