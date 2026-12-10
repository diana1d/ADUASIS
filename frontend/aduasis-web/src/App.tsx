import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './index.css';

import RutaProtegida from './Componentes/comunes/RutaProtegida';
import LayoutPrincipal from './Layouts/LayoutPrincipal';
import PaginaLogin from './Paginas/PaginaLogin';
import PaginaPanel from './Paginas/PaginaPanel';
import PaginaActivos from './Paginas/PaginaActivos';
import PaginaDetalleActivo from './Paginas/PaginaDetalleActivo';
import PaginaNuevoActivo from './Paginas/PaginaNuevoActivo';
import PaginaEditarActivo from './Paginas/PaginaEditarActivo';
import PaginaUsuarios from './Paginas/PaginaUsuarios';
import PaginaNuevoUsuario from './Paginas/PaginaNuevoUsuario';
import PaginaEditarUsuario from './Paginas/PaginaEditarUsuario';
import PaginaCatalogos from './Paginas/PaginaCatalogos';
import PaginaUbicaciones from './Paginas/PaginaUbicaciones';
import PaginaMantenimientos from './Paginas/PaginaMantenimientos';
import PaginaDetalleMantenimiento from './Paginas/PaginaDetalleMantenimiento';
import PaginaFormularioMantenimiento from './Paginas/PaginaFormularioMantenimiento';
import PaginaAgregarActivoMantenimiento from './Paginas/PaginaAgregarActivoMantenimiento';
import PaginaConfiguracion from './Paginas/PaginaConfiguracion';
import PaginaVisualizacion3D from './Paginas/PaginaVisualizacion3D';
import PaginaTickets from './Paginas/PaginaTickets';
import PaginaReportes from './Paginas/PaginaReportes';

/**
 * Componente raíz de la aplicación.
 * Define la estructura de rutas y navegación.
 *
 * Rutas públicas:  /  (login)
 * Rutas protegidas: /panel, /activos, /activos/:id
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública — Login */}
        <Route path="/" element={<PaginaLogin />} />

        {/* Rutas protegidas — requieren autenticación */}
        <Route
          element={
            <RutaProtegida>
              <LayoutPrincipal />
            </RutaProtegida>
          }
        >
          <Route path="/panel" element={<PaginaPanel />} />
          <Route path="/activos" element={<PaginaActivos />} />
          <Route path="/activos/nuevo" element={<PaginaNuevoActivo />} />
          <Route path="/activos/:id" element={<PaginaDetalleActivo />} />
          <Route path="/activos/:id/editar" element={<PaginaEditarActivo />} />
          <Route path="/usuarios" element={<PaginaUsuarios />} />
          <Route path="/usuarios/nuevo" element={<PaginaNuevoUsuario />} />
          <Route path="/usuarios/:id/editar" element={<PaginaEditarUsuario />} />
          <Route path="/catalogos" element={<PaginaCatalogos />} />
          <Route path="/ubicaciones" element={<PaginaUbicaciones />} />
          <Route path="/mantenimientos" element={<PaginaMantenimientos />} />
          <Route path="/mantenimientos/nuevo" element={<PaginaFormularioMantenimiento />} />
          <Route path="/mantenimientos/:id" element={<PaginaDetalleMantenimiento />} />
          <Route path="/mantenimientos/:id/editar" element={<PaginaFormularioMantenimiento />} />
          <Route path="/mantenimientos/:id/agregar-activo" element={<PaginaAgregarActivoMantenimiento />} />
          <Route path="/configuracion" element={<PaginaConfiguracion />} />
          <Route path="/visualizacion" element={<PaginaVisualizacion3D />} />
          <Route path="/tickets" element={<PaginaTickets />} />
          <Route path="/reportes" element={<PaginaReportes />} />
          {/* Ruta por defecto dentro del layout */}
          <Route path="/panel/*" element={<Navigate to="/panel" replace />} />
        </Route>

        {/* Cualquier ruta desconocida redirige al login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
