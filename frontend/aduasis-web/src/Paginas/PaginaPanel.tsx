import { useEffect, useState } from 'react';
import React from 'react';
import { Link } from 'react-router-dom';
import TarjetaEstadistica from '../Componentes/comunes/TarjetaEstadistica';
import Cargando from '../Componentes/comunes/Cargando';
import MensajeError from '../Componentes/comunes/MensajeError';
import servicioActivos from '../Servicios/servicioActivos';
import type { Activo } from '../Tipos/activos';
import { usarSesion } from '../Hooks/usarSesion';

/**
 * Panel principal (dashboard).
 * Muestra estadísticas generales de los activos del sistema.
 */
export default function PaginaPanel() {
  const [activos, setActivos] = useState<Activo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const { usuario } = usarSesion();

  useEffect(() => {
    servicioActivos
      .obtenerTodos()
      .then(setActivos)
      .catch(() => setError('No se pudieron cargar los datos del panel.'))
      .finally(() => setCargando(false));
  }, []);

  // Calcular estadísticas desde los activos cargados
  const totalActivos = activos.length;
  const operativos = activos.filter((a) => a.estadoActivo === 'Operativo').length;
  const enReparacion = activos.filter((a) => a.estadoActivo === 'En reparación').length;
  const sinUbicacion = activos.filter((a) => !a.espacioId).length;

  return (
    <div>
      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-0 fw-bold" style={{ color: '#f1f5f9' }}>
            Panel de control
          </h4>
          <small style={{ color: '#94a3b8' }}>
            Bienvenido/a, <strong style={{ color: '#cbd5e1' }}>{usuario?.nombreCompleto}</strong>
            {' · '}{new Date().toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </small>
        </div>
        <Link to="/activos" className="btn btn-primary btn-sm">
          <i className="bi bi-pc-display me-1" />
          Ver activos
        </Link>
      </div>

      {cargando && <Cargando />}
      {error && <MensajeError mensaje={error} />}

      {!cargando && !error && (
        <>
          {/* Estadísticas */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <TarjetaEstadistica
                titulo="Total de activos"
                valor={totalActivos}
                icono="bi-collection"
                colorIcono="text-primary"
                acento="#3b82f6"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <TarjetaEstadistica
                titulo="Operativos"
                valor={operativos}
                icono="bi-check-circle"
                colorIcono="text-success"
                acento="#22c55e"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <TarjetaEstadistica
                titulo="En reparación"
                valor={enReparacion}
                icono="bi-tools"
                colorIcono="text-warning"
                acento="#f59e0b"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <TarjetaEstadistica
                titulo="Sin ubicación"
                valor={sinUbicacion}
                icono="bi-geo-alt"
                colorIcono="text-danger"
                acento="#ef4444"
              />
            </div>
          </div>

          {/* Últimos activos registrados */}
          <div style={{
            background: '#1e293b', borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.07)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
            overflow: 'hidden',
          }}>
            <div style={{
              padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <h6 className="mb-0 fw-semibold" style={{ color: '#f1f5f9' }}>
                <i className="bi bi-clock-history me-2 text-primary" />
                Últimos activos registrados
              </h6>
              <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{activos.length} en total</span>
            </div>
            <div>
              {activos.length === 0 ? (
                <div className="text-center py-5" style={{ color: '#94a3b8' }}>
                  <i className="bi bi-inbox fs-3 d-block mb-2 opacity-50" />
                  No hay activos registrados todavía.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table mb-0" style={{ '--bs-table-bg': 'transparent' } as React.CSSProperties}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        {['Código', 'Nombre', 'Tipo', 'Estado', 'Ubicación'].map((h) => (
                          <th key={h} style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem', padding: '10px 16px', background: 'transparent', borderBottom: 'none', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activos.slice(0, 8).map((activo) => (
                        <tr key={activo.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.1s' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <td style={{ padding: '11px 16px', borderBottom: 'none' }}>
                            <Link to={`/activos/${activo.id}`} style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 600 }}>
                              {activo.codigoActivo}
                            </Link>
                          </td>
                          <td style={{ padding: '11px 16px', maxWidth: 200, borderBottom: 'none', color: '#e2e8f0' }} className="text-truncate">
                            {activo.nombreDescriptivo}
                          </td>
                          <td style={{ padding: '11px 16px', borderBottom: 'none', color: '#cbd5e1', fontSize: '0.85rem' }}>
                            {activo.tipoActivo}
                          </td>
                          <td style={{ padding: '11px 16px', borderBottom: 'none' }}>
                            <EstadoBadge estado={activo.estadoActivo} />
                          </td>
                          <td style={{ padding: '11px 16px', borderBottom: 'none', color: '#94a3b8', fontSize: '0.85rem' }}>
                            {activo.espacio ?? '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {activos.length > 8 && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
                <Link to="/activos" style={{ color: '#60a5fa', fontSize: '0.85rem', textDecoration: 'none' }}>
                  Ver todos los activos ({activos.length}) →
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Badge de color según el estado del activo */
function EstadoBadge({ estado }: { estado: string }) {
  const estilos: Record<string, { bg: string; color: string }> = {
    'Operativo':      { bg: 'rgba(34,197,94,0.15)',  color: '#4ade80' },
    'En reparación':  { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24' },
    'En bodega':      { bg: 'rgba(100,116,139,0.2)', color: '#94a3b8' },
    'Dado de baja':   { bg: 'rgba(239,68,68,0.15)',  color: '#f87171' },
    'En préstamo':    { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa' },
  };
  const s = estilos[estado] ?? { bg: 'rgba(100,116,139,0.2)', color: '#94a3b8' };
  return (
    <span style={{
      background: s.bg, color: s.color,
      borderRadius: 20, padding: '3px 10px',
      fontSize: '0.75rem', fontWeight: 600,
    }}>{estado}</span>
  );
}
