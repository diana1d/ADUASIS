import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { usarSesion } from '../Hooks/usarSesion';
import { usarPermisos } from '../Hooks/usarPermisos';
import servicioAutenticacion from '../Servicios/servicioAutenticacion';

export default function LayoutPrincipal() {
  const { usuario, cerrarSesion } = usarSesion();
  const { modulos, cargado, cargarPermisos, limpiarPermisos } = usarPermisos();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Cargar permisos al montar el layout (una sola vez)
  useEffect(() => {
    if (!cargado) {
      cargarPermisos();
    }
  }, [cargado, cargarPermisos]);

  const manejarCerrarSesion = async () => {
    try {
      await servicioAutenticacion.cerrarSesion();
    } catch {
      // Si falla el logout en el servidor igual limpiamos localmente
    } finally {
      limpiarPermisos();
      cerrarSesion();
      navigate('/');
    }
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Barra lateral */}
      <nav
        className="d-flex flex-column bg-dark text-white"
        style={{ width: '240px', minHeight: '100vh', flexShrink: 0 }}
      >
        {/* Logo / nombre del sistema */}
        <div className="p-3 border-bottom border-secondary">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-shield-check fs-4 text-primary"></i>
            <div>
              <div className="fw-bold" style={{ fontSize: '0.95rem' }}>ADUASIS</div>
              <div className="text-secondary" style={{ fontSize: '0.7rem' }}>Aduana Nacional La Paz</div>
            </div>
          </div>
        </div>

        {/* Módulos disponibles según permisos */}
        <ul className="nav flex-column p-2 flex-grow-1">
          {modulos.map((modulo) => (
            <li key={modulo.codigo} className="nav-item">
              <NavLink
                to={modulo.ruta || '#'}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-2 rounded px-2 py-2 mb-1 ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-secondary hover-text-white'
                  }`
                }
                style={{ fontSize: '0.88rem' }}
              >
                <i className={`bi ${modulo.icono || 'bi-circle'}`}></i>
                {modulo.nombre}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Info del usuario al pie */}
        <div className="p-3 border-top border-secondary">
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-person-circle fs-5 text-secondary"></i>
            <div style={{ fontSize: '0.8rem' }}>
              <div className="fw-semibold text-white">{usuario?.nombreCompleto}</div>
              <div className="text-secondary">{usuario?.rol}</div>
            </div>
          </div>
          <button
            onClick={manejarCerrarSesion}
            className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
          >
            <i className="bi bi-box-arrow-left"></i>
            Cerrar sesión
          </button>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="flex-grow-1 bg-light" style={{ overflow: 'auto' }}>
        {/* Cabecera superior */}
        <header className="bg-white border-bottom px-4 py-2 d-flex align-items-center justify-content-between sticky-top">
          <button
            className="btn btn-sm btn-outline-secondary d-md-none"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <i className="bi bi-list"></i>
          </button>
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>
            Sistema de Gestión de Activos Tecnológicos
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary">{usuario?.rol}</span>
          </div>
        </header>

        {/* Contenido de cada página */}
        <div className="p-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
