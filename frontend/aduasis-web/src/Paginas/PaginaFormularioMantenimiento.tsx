import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { crearMantenimiento, obtenerMantenimiento, actualizarMantenimiento } from '../Servicios/servicioMantenimientos';
import Cargando from '../Componentes/comunes/Cargando';

export default function PaginaFormularioMantenimiento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const esEdicion = Boolean(id);

  const anioActual = new Date().getFullYear();
  const [form, setForm] = useState({
    trimestre: String(Math.ceil((new Date().getMonth() + 1) / 3)),
    anio: String(anioActual),
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    lugar: 'La Paz',
    areaOrganizacional: '',
    observaciones: '',
  });
  const [cargando, setCargando]   = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    if (!esEdicion) return;
    setCargando(true);
    obtenerMantenimiento(Number(id))
      .then(m => setForm({
        trimestre: String(m.trimestre),
        anio: String(m.anio),
        fechaInicio: m.fechaInicio,
        fechaFin: m.fechaFin ?? '',
        lugar: m.lugar,
        areaOrganizacional: m.areaOrganizacional,
        observaciones: m.observaciones ?? '',
      }))
      .catch(() => setError('No se pudo cargar el mantenimiento.'))
      .finally(() => setCargando(false));
  }, [id, esEdicion]);

  const guardar = async () => {
    if (!form.areaOrganizacional.trim()) { setError('El área organizacional es obligatoria.'); return; }
    if (!form.fechaInicio) { setError('La fecha de inicio es obligatoria.'); return; }

    setGuardando(true); setError(null);
    try {
      const payload = {
        trimestre: parseInt(form.trimestre),
        anio: parseInt(form.anio),
        fechaInicio: form.fechaInicio,
        fechaFin: form.fechaFin || undefined,
        lugar: form.lugar.trim(),
        areaOrganizacional: form.areaOrganizacional.trim(),
        observaciones: form.observaciones.trim() || undefined,
        detalles: [],
      };

      if (esEdicion) {
        await actualizarMantenimiento(Number(id), payload);
        navigate(`/mantenimientos/${id}`);
      } else {
        const creado = await crearMantenimiento(payload);
        navigate(`/mantenimientos/${creado.id}`);
      }
    } catch {
      setError('No se pudo guardar. Verifica los datos.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  return (
    <div>
      <div className="mb-4">
        <button className="btn btn-sm btn-outline-secondary mb-2" onClick={() => navigate('/mantenimientos')}>
          <i className="bi bi-arrow-left me-1"></i> Volver
        </button>
        <h4 className="fw-bold mb-0">{esEdicion ? 'Editar mantenimiento' : 'Nuevo mantenimiento'}</h4>
        <small className="text-muted">Complete los datos del encabezado. Luego podrá agregar los activos.</small>
      </div>

      <div className="card border-0 shadow-sm" style={{ maxWidth: '700px' }}>
        <div className="card-body">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Trimestre *</label>
              <select className="form-select" value={form.trimestre}
                onChange={e => setForm(p => ({ ...p, trimestre: e.target.value }))}>
                <option value="1">1er Trimestre (Ene–Mar)</option>
                <option value="2">2do Trimestre (Abr–Jun)</option>
                <option value="3">3er Trimestre (Jul–Sep)</option>
                <option value="4">4to Trimestre (Oct–Dic)</option>
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold small">Año *</label>
              <select className="form-select" value={form.anio}
                onChange={e => setForm(p => ({ ...p, anio: e.target.value }))}>
                {Array.from({ length: 5 }, (_, i) => anioActual - i).map(a =>
                  <option key={a} value={a}>{a}</option>
                )}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold small">Fecha de inicio *</label>
              <input type="date" className="form-control" value={form.fechaInicio}
                onChange={e => setForm(p => ({ ...p, fechaInicio: e.target.value }))} />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold small">Fecha de fin</label>
              <input type="date" className="form-control" value={form.fechaFin}
                onChange={e => setForm(p => ({ ...p, fechaFin: e.target.value }))} />
              <div className="form-text">Opcional. Si el mantenimiento dura varios días.</div>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold small">Lugar *</label>
              <input className="form-control" value={form.lugar}
                onChange={e => setForm(p => ({ ...p, lugar: e.target.value }))}
                placeholder="Ej: La Paz" />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold small">Área Organizacional *</label>
              <input className="form-control" value={form.areaOrganizacional}
                onChange={e => setForm(p => ({ ...p, areaOrganizacional: e.target.value }))}
                placeholder="Ej: GRLPZ/ILP" />
              <div className="form-text">Tal como aparece en la planilla física.</div>
            </div>

            <div className="col-12">
              <label className="form-label fw-semibold small">Observaciones</label>
              <textarea className="form-control" rows={3} value={form.observaciones}
                onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))} />
            </div>
          </div>

          <div className="d-flex gap-2 mt-4">
            <button className="btn btn-primary" onClick={guardar} disabled={guardando}>
              {guardando
                ? <><span className="spinner-border spinner-border-sm me-2"></span>Guardando...</>
                : <><i className="bi bi-check-lg me-1"></i>{esEdicion ? 'Guardar cambios' : 'Crear y agregar activos'}</>
              }
            </button>
            <button className="btn btn-outline-secondary" onClick={() => navigate('/mantenimientos')}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
