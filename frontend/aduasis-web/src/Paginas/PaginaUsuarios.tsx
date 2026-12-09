import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarUsuarios, eliminarUsuario } from '../Servicios/servicioUsuarios';
import type { Usuario } from '../Tipos/permisos';
import Cargando from '../Componentes/comunes/Cargando';
import MensajeError from '../Componentes/comunes/MensajeError';

export default function PaginaUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      setError(null);
      const datos = await listarUsuarios();
      setUsuarios(datos);
    } catch {
      setError('No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargarUsuarios(); }, []);

  const manejarEliminar = async (id: number, nombre: string) => {
    if (!confirm(`¿Desactivar al usuario "${nombre}"?`)) return;
    try {
      await eliminarUsuario(id);
      await cargarUsuarios();
    } catch {
      alert('No se pudo desactivar el usuario.');
    }
  };

  if (cargando) return <Cargando />;
  if (error) return <MensajeError mensaje={error} onReintentar={cargarUsuarios} />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-0 fw-bold">Usuarios</h4>
          <small className="text-muted">{usuarios.length} usuario(s) registrado(s)</small>
        </div>
        <Link to="/usuarios/nuevo" className="btn btn-primary d-flex align-items-center gap-1">
          <i className="bi bi-person-plus"></i> Nuevo usuario
        </Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Último acceso</th>
                <th style={{ width: '120px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white"
                          style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>
                          {u.nombre[0]}{u.apellido[0]}
                        </div>
                        <div>
                          <div className="fw-semibold">{u.nombreCompleto}</div>
                        </div>
                      </div>
                    </td>
                    <td><code>{u.nombreUsuario}</code></td>
                    <td>{u.correo}</td>
                    <td>
                      <span className={`badge ${
                        u.rol === 'Administrador' ? 'bg-danger' :
                        u.rol === 'Pasante' ? 'bg-success' : 'bg-secondary'
                      }`}>
                        {u.rol}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.activo ? 'bg-success' : 'bg-secondary'}`}>
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="text-muted" style={{ fontSize: '0.82rem' }}>
                      {u.ultimoAcceso
                        ? new Date(u.ultimoAcceso).toLocaleDateString('es-BO')
                        : 'Nunca'}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Link
                          to={`/usuarios/${u.id}/editar`}
                          className="btn btn-sm btn-outline-primary"
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title={u.activo ? 'Desactivar' : 'Ya inactivo'}
                          disabled={!u.activo}
                          onClick={() => manejarEliminar(u.id, u.nombreCompleto)}
                        >
                          <i className="bi bi-person-x"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
