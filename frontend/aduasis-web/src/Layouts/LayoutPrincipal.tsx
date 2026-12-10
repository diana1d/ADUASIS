import { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { usarSesion } from '../Hooks/usarSesion';
import { usarPermisos } from '../Hooks/usarPermisos';
import servicioAutenticacion from '../Servicios/servicioAutenticacion';

// Paleta de colores dark
const C = {
  bg:        '#0f172a',   // fondo global
  sidebar:   '#0f172a',   // sidebar
  card:      '#1e293b',   // tarjetas / header
  cardHover: '#263348',
  border:    'rgba(255,255,255,0.07)',
  text:      '#e2e8f0',
  textMuted: '#64748b',
  accent:    '#3b82f6',
  accentBg:  'rgba(59,130,246,0.15)',
};

export default function LayoutPrincipal() {
  const { usuario, cerrarSesion } = usarSesion();
  const { modulos, cargado, cargarPermisos, limpiarPermisos } = usarPermisos();
  const navigate = useNavigate();

  useEffect(() => {
    if (!cargado) cargarPermisos();
  }, [cargado, cargarPermisos]);

  const manejarCerrarSesion = async () => {
    try { await servicioAutenticacion.cerrarSesion(); } catch { /* ignorar */ }
    finally { limpiarPermisos(); cerrarSesion(); navigate('/'); }
  };

  const iniciales = usuario?.nombreCompleto
    ?.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase() ?? '?';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: C.bg }}>

      {/* ── BARRA LATERAL ─────────────────────────────────────────── */}
      <nav style={{
        width: 240, minHeight: '100vh', flexShrink: 0, display: 'flex',
        flexDirection: 'column', background: C.sidebar,
        borderRight: `1px solid ${C.border}`,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo_aduana.png" alt="Aduana"
              style={{ width: 38, height: 38, objectFit: 'contain', flexShrink: 0 }} />
            <div>
              <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '1rem', letterSpacing: 1 }}>
                ADUASIS
              </div>
              <div style={{ fontSize: '0.67rem', color: C.textMuted }}>
                Aduana Nacional · La Paz
              </div>
            </div>
          </div>
        </div>

        {/* Módulos */}
        <ul style={{ listStyle: 'none', margin: 0, padding: '10px 8px', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {modulos.map((modulo) => (
            <li key={modulo.codigo}>
              <NavLink
                to={modulo.ruta || '#'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8,
                  fontSize: '0.86rem', textDecoration: 'none', fontWeight: 500,
                  transition: 'all 0.15s',
                  background: isActive ? C.accentBg : 'transparent',
                  color: isActive ? '#93c5fd' : '#94a3b8',
                  borderLeft: isActive ? `3px solid ${C.accent}` : '3px solid transparent',
                })}
              >
                <i className={`bi ${modulo.icono || 'bi-circle'}`} style={{ fontSize: 15 }} />
                {modulo.nombre}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Usuario al pie */}
        <div style={{ padding: '12px 16px', borderTop: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700, color: '#fff',
            }}>{iniciales}</div>
            <div style={{ overflow: 'hidden', fontSize: '0.78rem' }}>
              <div style={{ color: C.text, fontWeight: 600 }} className="text-truncate">
                {usuario?.nombreCompleto}
              </div>
              <div style={{ color: C.textMuted }}>{usuario?.rol}</div>
            </div>
          </div>
          <button onClick={manejarCerrarSesion} style={{
            width: '100%', background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`,
            borderRadius: 8, color: '#94a3b8', fontSize: '0.8rem', padding: '6px 0',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            transition: 'background 0.15s',
          }}>
            <i className="bi bi-box-arrow-left" /> Cerrar sesión
          </button>
        </div>
      </nav>

      {/* ── ÁREA PRINCIPAL ────────────────────────────────────────── */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>

        {/* Cabecera */}
        <header style={{
          background: C.card, borderBottom: `1px solid ${C.border}`,
          padding: '10px 24px', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <div style={{ color: C.textMuted, fontSize: '0.83rem' }}>
            <i className="bi bi-building me-1" />
            Sistema de Gestión de Activos Tecnológicos
          </div>
          <span style={{
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            color: '#fff', borderRadius: 20, padding: '3px 14px',
            fontSize: '0.75rem', fontWeight: 600,
          }}>{usuario?.rol}</span>
        </header>

        {/* Contenido de la página */}
        <main style={{ padding: 24, flexGrow: 1 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
