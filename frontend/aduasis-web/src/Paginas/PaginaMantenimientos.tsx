import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerMantenimientos, eliminarMantenimiento } from '../Servicios/servicioMantenimientos';
import type { Mantenimiento } from '../Tipos/mantenimientos';
import Cargando from '../Componentes/comunes/Cargando';

const TRIMESTRES = ['', '1er Trimestre', '2do Trimestre', '3er Trimestre', '4to Trimestre'];

export default function PaginaMantenimientos() {
  const [items, setItems]       = useState<Mantenimiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [anio, setAnio]         = useState<number>(new Date().getFullYear());
  const [trimestre, setTrimestre] = useState<number>(0);
  const navigate = useNavigate();

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const data = await obtenerMantenimientos(anio, trimestre || undefined);
      setItems(data);
    } finally {
      setCargando(false);
    }
  }, [anio, trimestre]);

  useEffect(() => { cargar(); }, [cargar]);

  const eliminar = async (id: number, correlativo: number) => {
    if (!confirm(`¿Eliminar el mantenimiento N° ${correlativo}? Esta acción no se puede deshacer.`)) return;
    try { await eliminarMantenimiento(id); await cargar(); }
    catch { alert('No se pudo eliminar.'); }
  };

  const aniosDisponibles = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <h4 className="fw-bold mb-0">Mantenimientos</h4>
          <small className="text-muted">Registro de mantenimiento preventivo — R-472 / R-473</small>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2"
          onClick={() => navigate('/mantenimientos/nuevo')}>
          <i className="bi bi-plus-lg"></i> Nuevo mantenimiento
        </button>
      </div>

      {/* Filtros */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex gap-3 align-items-center flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <label className="form-label mb-0 fw-semibold small">Año:</label>
            <select className="form-select form-select-sm" style={{ width: '100px' }}
              value={anio} onChange={e => setAnio(parseInt(e.target.value))}>
              {aniosDisponibles.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="d-flex align-items-center gap-2">
            <label className="form-label mb-0 fw-semibold small">Trimestre:</label>
            <select className="form-select form-select-sm" style={{ width: '160px' }}
              value={trimestre} onChange={e => setTrimestre(parseInt(e.target.value))}>
              <option value={0}>Todos</option>
              {[1, 2, 3, 4].map(t => <option key={t} value={t}>{TRIMESTRES[t]}</option>)}
            </select>
          </div>
          <span className="text-muted small">{items.length} registro(s)</span>
        </div>
      </div>

      {/* Tabla */}
      {cargando ? <Cargando /> : (
        <div className="card border-0 shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: '60px' }}>N°</th>
                <th>Trimestre / Año</th>
                <th>Fecha</th>
                <th>Área Organizacional</th>
                <th style={{ width: '80px' }}>Activos</th>
                <th>Registrado por</th>
                <th style={{ width: '130px' }}></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0
                ? <tr><td colSpan={7} className="text-center text-muted py-5">Sin registros de mantenimiento.</td></tr>
                : items.map(m => (
                  <tr key={m.id}>
                    <td className="fw-bold text-center">{m.numeroCorrelativo}</td>
                    <td>
                      <span className="badge bg-primary">{TRIMESTRES[m.trimestre]}</span>
                      <span className="ms-2 text-muted small">{m.anio}</span>
                    </td>
                    <td className="small">{m.fechaInicio}</td>
                    <td className="fw-semibold">{m.areaOrganizacional}</td>
                    <td className="text-center">
                      <span className="badge bg-secondary">{m.totalActivos}</span>
                    </td>
                    <td className="small text-muted">{m.registradoPor}</td>
                    <td className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" title="Ver detalle"
                        onClick={() => navigate(`/mantenimientos/${m.id}`)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-secondary" title="Editar"
                        onClick={() => navigate(`/mantenimientos/${m.id}/editar`)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" title="Eliminar"
                        onClick={() => eliminar(m.id, m.numeroCorrelativo)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
