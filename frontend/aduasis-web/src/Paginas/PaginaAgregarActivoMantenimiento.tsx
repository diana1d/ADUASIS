import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import clienteHttp from '../Servicios/clienteHttp';
import { agregarDetalle } from '../Servicios/servicioMantenimientos';
import type { Activo } from '../Tipos/activos';
import Cargando from '../Componentes/comunes/Cargando';

export default function PaginaAgregarActivoMantenimiento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [activos, setActivos]   = useState<Activo[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const hoy = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    activoId: 0,
    fecha: hoy,
    trabajoLg: false,
    trabajoCp: false,
    trabajoMc: false,
    trabajoAs: false,
    trabajoDs: false,
    trabajoEd: false,
    trabajoObservacion: '',
    estadoEquipo: 'Bueno',
    precintoTipo: '',
    precintoJustificacion: '',
    precintoNumero: '',
  });

  useEffect(() => {
    clienteHttp.get<Activo[]>('/activos')
      .then(r => setActivos(r.data))
      .finally(() => setCargando(false));
  }, []);

  const activosFiltrados = activos.filter(a =>
    a.codigoActivo.toLowerCase().includes(busqueda.toLowerCase()) ||
    a.nombreDescriptivo.toLowerCase().includes(busqueda.toLowerCase())
  );

  const activoSeleccionado = activos.find(a => a.id === form.activoId);

  const guardar = async () => {
    if (!form.activoId) { setError('Selecciona un activo.'); return; }
    if (!form.trabajoLg && !form.trabajoCp && !form.trabajoMc &&
        !form.trabajoAs && !form.trabajoDs && !form.trabajoEd &&
        !form.trabajoObservacion) {
      setError('Indica al menos un trabajo realizado.');
      return;
    }
    setGuardando(true); setError(null);
    try {
      await agregarDetalle(Number(id), {
        activoId: form.activoId,
        fecha: form.fecha,
        trabajoLg: form.trabajoLg,
        trabajoCp: form.trabajoCp,
        trabajoMc: form.trabajoMc,
        trabajoAs: form.trabajoAs,
        trabajoDs: form.trabajoDs,
        trabajoEd: form.trabajoEd,
        trabajoObservacion: form.trabajoObservacion || undefined,
        estadoEquipo: form.estadoEquipo,
        precintoTipo: form.precintoTipo || undefined,
        precintoJustificacion: form.precintoJustificacion || undefined,
        precintoNumero: form.precintoNumero || undefined,
      });
      navigate(`/mantenimientos/${id}`);
    } catch {
      setError('No se pudo agregar el activo.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  return (
    <div>
      <div className="mb-4">
        <button className="btn btn-sm btn-outline-secondary mb-2"
          onClick={() => navigate(`/mantenimientos/${id}`)}>
          <i className="bi bi-arrow-left me-1"></i> Volver al mantenimiento
        </button>
        <h4 className="fw-bold mb-0">Agregar activo al mantenimiento</h4>
      </div>

      <div className="row g-4">
        {/* Columna izquierda: selección de activo */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h6 className="mb-0 fw-semibold">1. Seleccionar activo</h6>
            </div>
            <div className="card-body">
              <input className="form-control form-control-sm mb-3" placeholder="Buscar por código o nombre..."
                value={busqueda} onChange={e => setBusqueda(e.target.value)} />
              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {activosFiltrados.map(a => (
                  <div key={a.id}
                    className={`p-2 mb-1 rounded cursor-pointer border ${form.activoId === a.id ? 'border-primary bg-primary bg-opacity-10' : 'border-transparent'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setForm(p => ({ ...p, activoId: a.id }))}>
                    <div className="fw-semibold small">{a.codigoActivo}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>{a.nombreDescriptivo}</div>
                  </div>
                ))}
                {activosFiltrados.length === 0 && (
                  <div className="text-muted text-center py-3 small">Sin resultados.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha: formulario del detalle */}
        <div className="col-md-7">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h6 className="mb-0 fw-semibold">2. Datos del mantenimiento</h6>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}

              {activoSeleccionado && (
                <div className="alert alert-info py-2 small mb-3">
                  <strong>Activo:</strong> {activoSeleccionado.codigoActivo} — {activoSeleccionado.nombreDescriptivo}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-semibold small">Fecha *</label>
                <input type="date" className="form-control form-control-sm" value={form.fecha}
                  onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} />
              </div>

              {/* Trabajos realizados */}
              <div className="mb-3">
                <label className="form-label fw-semibold small">Trabajo realizado *</label>
                <div className="row g-2">
                  {([
                    { key: 'trabajoLg', label: 'LG — Limpieza general' },
                    { key: 'trabajoCp', label: 'CP — Cambio de pasta' },
                    { key: 'trabajoMc', label: 'MC — Mant. correctivo' },
                    { key: 'trabajoAs', label: 'AS — Act. software' },
                    { key: 'trabajoDs', label: 'DS — Desinstalación' },
                    { key: 'trabajoEd', label: 'ED — Espacio en disco' },
                  ] as { key: keyof typeof form; label: string }[]).map(t => (
                    <div key={t.key} className="col-6">
                      <div className="form-check">
                        <input type="checkbox" className="form-check-input"
                          checked={Boolean(form[t.key])}
                          onChange={e => setForm(p => ({ ...p, [t.key]: e.target.checked }))} />
                        <label className="form-check-label small">{t.label}</label>
                      </div>
                    </div>
                  ))}
                </div>
                <input className="form-control form-control-sm mt-2" value={form.trabajoObservacion}
                  onChange={e => setForm(p => ({ ...p, trabajoObservacion: e.target.value }))}
                  placeholder="Observación adicional (opcional)" />
              </div>

              {/* Estado */}
              <div className="mb-3">
                <label className="form-label fw-semibold small">Estado del equipo *</label>
                <select className="form-select form-select-sm" value={form.estadoEquipo}
                  onChange={e => setForm(p => ({ ...p, estadoEquipo: e.target.value }))}>
                  <option value="Bueno">Bueno</option>
                  <option value="Regular">Regular</option>
                  <option value="Malo">Malo</option>
                </select>
              </div>

              {/* Precinto */}
              <div className="mb-3 border rounded p-3 bg-light">
                <label className="form-label fw-semibold small mb-2">Precinto de seguridad (R-473)</label>
                <div className="row g-2">
                  <div className="col-4">
                    <label className="form-label small">Tipo</label>
                    <select className="form-select form-select-sm" value={form.precintoTipo}
                      onChange={e => setForm(p => ({ ...p, precintoTipo: e.target.value }))}>
                      <option value="">— Ninguno —</option>
                      <option value="PM">PM — Metálico</option>
                      <option value="PA">PA — Adhesivo</option>
                    </select>
                  </div>
                  <div className="col-4">
                    <label className="form-label small">Justificación</label>
                    <select className="form-select form-select-sm" value={form.precintoJustificacion}
                      onChange={e => setForm(p => ({ ...p, precintoJustificacion: e.target.value }))}>
                      <option value="">—</option>
                      <option value="N">N — Nuevo</option>
                      <option value="S">S — Soporte Técnico</option>
                      <option value="M">M — Mantenimiento</option>
                      <option value="V">V — Valoración Técnica</option>
                    </select>
                  </div>
                  <div className="col-4">
                    <label className="form-label small">N° de precinto</label>
                    <input className="form-control form-control-sm" value={form.precintoNumero}
                      onChange={e => setForm(p => ({ ...p, precintoNumero: e.target.value }))}
                      placeholder="Ej: 3-00402" />
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" onClick={guardar} disabled={guardando || !form.activoId}>
                  {guardando
                    ? <span className="spinner-border spinner-border-sm"></span>
                    : <><i className="bi bi-plus-lg me-1"></i>Agregar activo</>
                  }
                </button>
                <button className="btn btn-outline-secondary"
                  onClick={() => navigate(`/mantenimientos/${id}`)}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
