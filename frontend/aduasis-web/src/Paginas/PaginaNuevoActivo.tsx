import { Link } from 'react-router-dom';
import FormularioActivo from '../Caracteristicas/activos/FormularioActivo';

/**
 * Página para registrar un nuevo activo tecnológico.
 */
export default function PaginaNuevoActivo() {
  return (
    <div>
      <div className="mb-4">
        <Link to="/activos" className="text-decoration-none text-muted small">
          <i className="bi bi-arrow-left me-1"></i>Volver a activos
        </Link>
        <h4 className="mb-0 fw-bold mt-1">Registrar nuevo activo</h4>
        <small className="text-muted">
          Complete los campos obligatorios marcados con <span className="text-danger">*</span>
        </small>
      </div>

      <FormularioActivo />
    </div>
  );
}
