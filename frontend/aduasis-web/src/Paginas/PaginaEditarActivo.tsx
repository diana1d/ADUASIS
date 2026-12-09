import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import FormularioActivo from '../Caracteristicas/activos/FormularioActivo';
import Cargando from '../Componentes/comunes/Cargando';
import MensajeError from '../Componentes/comunes/MensajeError';
import servicioActivos from '../Servicios/servicioActivos';
import type { Activo } from '../Tipos/activos';

/**
 * Página para editar un activo existente.
 * Carga los datos actuales del activo y los pasa al formulario.
 */
export default function PaginaEditarActivo() {
  const { id } = useParams<{ id: string }>();
  const [activo, setActivo] = useState<Activo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    servicioActivos
      .obtenerPorId(parseInt(id))
      .then(setActivo)
      .catch(() => setError('No se pudo cargar el activo.'))
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} />;
  if (!activo) return null;

  return (
    <div>
      <div className="mb-4">
        <Link to={`/activos/${id}`} className="text-decoration-none text-muted small">
          <i className="bi bi-arrow-left me-1"></i>Volver al detalle
        </Link>
        <h4 className="mb-0 fw-bold mt-1">Editar activo</h4>
        <small className="text-muted">{activo.codigoActivo} — {activo.nombreDescriptivo}</small>
      </div>

      <FormularioActivo activoExistente={activo} />
    </div>
  );
}
