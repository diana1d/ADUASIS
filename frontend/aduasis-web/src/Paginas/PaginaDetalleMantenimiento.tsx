import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerMantenimiento, eliminarDetalle, actualizarDetalle } from '../Servicios/servicioMantenimientos';
import { generarR472, generarR473 } from '../Utilidades/generadorPdfMantenimiento';
import type { Mantenimiento, MantenimientoDetalle } from '../Tipos/mantenimientos';
import Cargando from '../Componentes/comunes/Cargando';

const TRIMESTRES = ['', '1er Trimestre', '2do Trimestre', '3er Trimestre', '4to Trimestre'];

type FormDetalle = {
  fecha: string;
  trabajoLg: boolean; trabajoCp: boolean; trabajoMc: boolean;
  trabajoAs: boolean; trabajoDs: boolean; trabajoEd: boolean;
  trabajoObservacion: string;
  estadoEquipo: string;
  precintoTipo: string;
  precintoJustificacion: string;
  precintoNumero: string;
};

function formDesdeDetalle(d: MantenimientoDetalle): FormDetalle {
  return {
    fecha: d.fecha,
    trabajoLg: d.trabajoLg, trabajoCp: d.trabajoCp, trabajoMc: d.trabajoMc,
    trabajoAs: d.trabajoAs, trabajoDs: d.trabajoDs, trabajoEd: d.trabajoEd,
    trabajoObservacion: d.trabajoObservacion ?? '',
    estadoEquipo: d.estadoEquipo,
    precintoTipo: d.precintoTipo ?? '',
    precintoJustificacion: d.precintoJustificacion ?? '',
    precintoNumero: d.precintoNumero ?? '',
  };
}

export default function PaginaDetalleMantenimiento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [mantenimiento, setMantenimiento] = useState<Mantenimiento | null>(null);
  const [cargando, setCargando]           = useState(true);
  const [error, setError]                 = useState<string | null>(null);

  // Estado del modal de edición
  const [detalleEditando, setDetalleEditando] = useState<MantenimientoDetalle | null>(null);
  const [form, setForm]                       = useState<FormDetalle | null>(null);
  const [guardando, setGuardando]             = useState(false);
  const [errorForm, setErrorForm]             = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const data = await obtenerMantenimiento(Number(id));
      setMantenimiento(data);
    } catch {
      setError('No se pudo cargar el mantenimiento.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, [id]);

  const quitarDetalle = async (detalleId: number) => {
    if (!confirm('¿Quitar este activo del mantenimiento?')) return;
    try { await eliminarDetalle(Number(id), detalleId); await cargar(); }
    catch { alert('No se pudo eliminar.'); }
  };

  const abrirEdicion = (d: MantenimientoDetalle) => {
    setDetalleEditando(d);
    setForm(formDesdeDetalle(d));
    setErrorForm(null);
  };

  const cerrarEdicion = () => {
    setDetalleEditando(null);
    setForm(null);
    setErrorForm(null);
  };

  const guardarEdicion = async () => {
    if (!detalleEditando || !form) return;
    if (!form.trabajoLg && !form.trabajoCp && !form.trabajoMc &&
        !form.trabajoAs && !form.trabajoDs && !form.trabajoEd &&
        !form.trabajoObservacion) {
      setErrorForm('Indica al menos un trabajo realizado.');
      return;
    }
    setGuardando(true); setErrorForm(null);
    try {
      await actualizarDetalle(Number(id), detalleEditando.id, {
        activoId:             detalleEditando.activoId,
        fecha:                form.fecha,
        trabajoLg:            form.trabajoLg,
        trabajoCp:            form.trabajoCp,
        trabajoMc:            form.trabajoMc,
        trabajoAs:            form.trabajoAs,
        trabajoDs:            form.trabajoDs,
        trabajoEd:            form.trabajoEd,
        trabajoObservacion:   form.trabajoObservacion || undefined,
        estadoEquipo:         form.estadoEquipo,
        precintoTipo:         form.precintoTipo || undefined,
        precintoJustificacion: form.precintoJustificacion || undefined,
        precintoNumero:       form.precintoNumero || undefined,
      });
      cerrarEdicion();
      await cargar();
    } catch {
      setErrorForm('No se pudo guardar los cambios.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;
  if (error || !mantenimiento) return <div className="alert alert-danger">{error ?? 'No encontrado.'}</div>;

  const trabajosTexto = (d: MantenimientoDetalle) => {
    const t: string[] = [];
    if (d.trabajoLg) t.push('LG');
    if (d.trabajoCp) t.push('CP');
    if (d.trabajoMc) t.push('MC');
    if (d.trabajoAs) t.push('AS');
    if (d.trabajoDs) t.push('DS');
    if (d.trabajoEd) t.push('ED');
    if (d.trabajoObservacion) t.push(`(${d.trabajoObservacion})`);
    return t.join(', ') || '—';
  };

  return (
    <div>
      {/* Cabecera */}
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <button className="btn btn-sm btn-outline-secondary mb-2" onClick={() => navigate('/mantenimientos')}>
            <i className="bi bi-arrow-left me-1"></i> Volver
          </button>
          <h4 className="fw-bold mb-0">
            Mantenimiento N° {mantenimiento.numeroCorrelativo} — {mantenimiento.anio}
          </h4>
          <span className="badge bg-primary">{TRIMESTRES[mantenimiento.trimestre]}</span>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-success d-flex align-items-center gap-2"
            onClick={() => generarR472(mantenimiento)}>
            <i className="bi bi-file-earmark-pdf"></i> R-472
          </button>
          <button className="btn btn-outline-success d-flex align-items-center gap-2"
            onClick={() => generarR473(mantenimiento)}>
            <i className="bi bi-file-earmark-pdf"></i> R-473
          </button>
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2"
            onClick={() => navigate(`/mantenimientos/${id}/editar`)}>
            <i className="bi bi-pencil"></i> Editar
          </button>
        </div>
      </div>

      {/* Info general */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <div className="small text-muted">Lugar</div>
              <div className="fw-semibold">{mantenimiento.lugar}</div>
            </div>
            <div className="col-md-3">
              <div className="small text-muted">Area Organizacional</div>
              <div className="fw-semibold">{mantenimiento.areaOrganizacional}</div>
            </div>
            <div className="col-md-2">
              <div className="small text-muted">Fecha inicio</div>
              <div className="fw-semibold">{mantenimiento.fechaInicio}</div>
            </div>
            <div className="col-md-2">
              <div className="small text-muted">Fecha fin</div>
              <div className="fw-semibold">{mantenimiento.fechaFin ?? '—'}</div>
            </div>
            <div className="col-md-2">
              <div className="small text-muted">Registrado por</div>
              <div className="fw-semibold">{mantenimiento.registradoPor}</div>
            </div>
            {mantenimiento.observaciones && (
              <div className="col-12">
                <div className="small text-muted">Observaciones</div>
                <div>{mantenimiento.observaciones}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabla de activos */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h6 className="mb-0 fw-bold">Activos atendidos (R-472)</h6>
          <button className="btn btn-sm btn-primary"
            onClick={() => navigate(`/mantenimientos/${id}/agregar-activo`)}>
            <i className="bi bi-plus-lg me-1"></i> Agregar activo
          </button>
        </div>
        <div className="card-body p-0">
          <table className="table table-hover align-middle mb-0">
            <thead className="">
              <tr>
                <th style={{ width: '40px' }}>N°</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Codigo activo</th>
                <th>Responsable</th>
                <th>Trabajo realizado</th>
                <th>Estado</th>
                <th>Precinto</th>
                <th style={{ width: '80px' }}></th>
              </tr>
            </thead>
            <tbody>
              {mantenimiento.detalles.length === 0
                ? <tr><td colSpan={9} className="text-center text-muted py-4">Sin activos agregados.</td></tr>
                : mantenimiento.detalles.map(d => (
                  <tr key={d.id} className={detalleEditando?.id === d.id ? 'table-warning' : ''}>
                    <td className="text-center fw-bold">{d.numeroFila}</td>
                    <td className="small">{d.fecha}</td>
                    <td className="small">{d.tipoActivo}</td>
                    <td><span className="badge" style={{background:'rgba(59,130,246,0.15)',color:'#93c5fd'}}>{d.codigoActivo}</span></td>
                    <td className="small">{d.responsableActivo ?? '—'}</td>
                    <td className="small">{trabajosTexto(d)}</td>
                    <td>
                      <span className={`badge ${
                        d.estadoEquipo === 'Bueno' ? 'bg-success' :
                        d.estadoEquipo === 'Regular' ? 'bg-warning' : 'bg-danger'
                      }`}>{d.estadoEquipo}</span>
                    </td>
                    <td className="small">{d.precintoNumero ?? '—'}</td>
                    <td className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" title="Editar"
                        onClick={() => abrirEdicion(d)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" title="Eliminar"
                        onClick={() => quitarDetalle(d.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leyenda */}
      <div className="card border-0">
        <div className="card-body py-2">
          <small className="text-muted">
            <strong style={{color:'#94a3b8'}}>Trabajos:</strong> LG=Limpieza general · CP=Cambio de pasta · MC=Mantenimiento correctivo ·
            AS=Actualizacion/instalacion software · DS=Desinstalacion · ED=Espacio en disco
          </small>
        </div>
      </div>

      {/* Modal de edición de detalle */}
      {detalleEditando && form && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Editar activo N° {detalleEditando.numeroFila} — {detalleEditando.codigoActivo}
                </h5>
                <button className="btn-close" onClick={cerrarEdicion}></button>
              </div>
              <div className="modal-body">
                {errorForm && <div className="alert alert-danger py-2 small">{errorForm}</div>}

                <div className="row g-3">
                  {/* Fecha */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Fecha *</label>
                    <input type="date" className="form-control form-control-sm" value={form.fecha}
                      onChange={e => setForm(p => p ? { ...p, fecha: e.target.value } : p)} />
                  </div>

                  {/* Estado */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Estado del equipo *</label>
                    <select className="form-select form-select-sm" value={form.estadoEquipo}
                      onChange={e => setForm(p => p ? { ...p, estadoEquipo: e.target.value } : p)}>
                      <option value="Bueno">Bueno</option>
                      <option value="Regular">Regular</option>
                      <option value="Malo">Malo</option>
                    </select>
                  </div>

                  {/* Trabajos realizados */}
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Trabajo realizado *</label>
                    <div className="row g-2">
                      {([
                        { key: 'trabajoLg' as const, label: 'LG — Limpieza general' },
                        { key: 'trabajoCp' as const, label: 'CP — Cambio de pasta' },
                        { key: 'trabajoMc' as const, label: 'MC — Mant. correctivo' },
                        { key: 'trabajoAs' as const, label: 'AS — Act. software' },
                        { key: 'trabajoDs' as const, label: 'DS — Desinstalacion' },
                        { key: 'trabajoEd' as const, label: 'ED — Espacio en disco' },
                      ]).map(t => (
                        <div key={t.key} className="col-md-4">
                          <div className="form-check">
                            <input type="checkbox" className="form-check-input"
                              checked={Boolean(form[t.key])}
                              onChange={e => setForm(p => p ? { ...p, [t.key]: e.target.checked } : p)} />
                            <label className="form-check-label small">{t.label}</label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <input className="form-control form-control-sm mt-2"
                      value={form.trabajoObservacion}
                      onChange={e => setForm(p => p ? { ...p, trabajoObservacion: e.target.value } : p)}
                      placeholder="Observacion adicional (opcional)" />
                  </div>

                  {/* Precinto */}
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Precinto de seguridad (R-473)</label>
                    <div className="row g-2">
                      <div className="col-md-4">
                        <label className="form-label small">Tipo</label>
                        <select className="form-select form-select-sm" value={form.precintoTipo}
                          onChange={e => setForm(p => p ? { ...p, precintoTipo: e.target.value } : p)}>
                          <option value="">— Ninguno —</option>
                          <option value="PM">PM — Metalico</option>
                          <option value="PA">PA — Adhesivo</option>
                        </select>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small">Justificacion</label>
                        <select className="form-select form-select-sm" value={form.precintoJustificacion}
                          onChange={e => setForm(p => p ? { ...p, precintoJustificacion: e.target.value } : p)}>
                          <option value="">—</option>
                          <option value="N">N — Nuevo</option>
                          <option value="S">S — Soporte Tecnico</option>
                          <option value="M">M — Mantenimiento</option>
                          <option value="V">V — Valoracion Tecnica</option>
                        </select>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small">N° de precinto</label>
                        <input className="form-control form-control-sm" value={form.precintoNumero}
                          onChange={e => setForm(p => p ? { ...p, precintoNumero: e.target.value } : p)}
                          placeholder="Ej: 3-00402" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary btn-sm" onClick={cerrarEdicion}>
                  Cancelar
                </button>
                <button className="btn btn-primary btn-sm" onClick={guardarEdicion} disabled={guardando}>
                  {guardando
                    ? <span className="spinner-border spinner-border-sm me-1"></span>
                    : <i className="bi bi-check-lg me-1"></i>
                  }
                  Guardar cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

