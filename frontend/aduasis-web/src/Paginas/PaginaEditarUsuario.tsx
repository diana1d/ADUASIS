import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { obtenerUsuario, actualizarUsuario, cambiarContrasena } from '../Servicios/servicioUsuarios';
import type { SolicitudActualizarUsuario } from '../Tipos/permisos';
import Cargando from '../Componentes/comunes/Cargando';
import MensajeError from '../Componentes/comunes/MensajeError';

export default function PaginaEditarUsuario() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<SolicitudActualizarUsuario>({
    nombre: '', apellido: '', correo: '', rolId: 2, activo: true,
  });

  const [formContrasena, setFormContrasena] = useState({
    contrasenaActual: '', contrasenaNueva: '',
  });
  const [cambiandoContrasena, setCambiandoContrasena] = useState(false);
  const [errorContrasena, setErrorContrasena] = useState<string | null>(null);
  const [contrasenaOk, setContrasenaOk] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      try {
        const usuario = await obtenerUsuario(parseInt(id!));
        setForm({
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          correo: usuario.correo,
          rolId: usuario.rolId,
          activo: usuario.activo,
        });
      } catch {
        setError('No se pudo cargar el usuario.');
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id]);

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : name === 'rolId' ? parseInt(value) : value,
    }));
  };

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await actualizarUsuario(parseInt(id!), form);
      navigate('/usuarios');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg || 'No se pudo actualizar el usuario.');
    } finally {
      setGuardando(false);
    }
  };

  const manejarCambioContrasena = async (e: React.FormEvent) => {
    e.preventDefault();
    setCambiandoContrasena(true);
    setErrorContrasena(null);
    setContrasenaOk(false);
    try {
      await cambiarContrasena(parseInt(id!), formContrasena.contrasenaActual, formContrasena.contrasenaNueva);
      setContrasenaOk(true);
      setFormContrasena({ contrasenaActual: '', contrasenaNueva: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setErrorContrasena(msg || 'No se pudo cambiar la contraseña.');
    } finally {
      setCambiandoContrasena(false);
    }
  };

  if (cargando) return <Cargando />;
  if (error && !form.nombre) return <MensajeError mensaje={error} />;

  return (
    <div style={{ maxWidth: '560px' }}>
      <div className="d-flex align-items-center gap-2 mb-4">
        <Link to="/usuarios" className="btn btn-sm btn-outline-secondary">
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h4 className="mb-0 fw-bold">Editar usuario</h4>
          <small className="text-muted">Modificar datos de la cuenta</small>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle"></i> {error}
        </div>
      )}

      {/* Formulario principal */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <form onSubmit={manejarEnvio}>
            <div className="row g-3">
              <div className="col-6">
                <label className="form-label fw-semibold">Nombre *</label>
                <input name="nombre" value={form.nombre} onChange={manejarCambio}
                  className="form-control" required />
              </div>
              <div className="col-6">
                <label className="form-label fw-semibold">Apellido *</label>
                <input name="apellido" value={form.apellido} onChange={manejarCambio}
                  className="form-control" required />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Correo electrónico *</label>
                <input name="correo" type="email" value={form.correo} onChange={manejarCambio}
                  className="form-control" required />
              </div>
              <div className="col-6">
                <label className="form-label fw-semibold">Rol *</label>
                <select name="rolId" value={form.rolId} onChange={manejarCambio} className="form-select">
                  <option value={1}>Administrador</option>
                  <option value={2}>Funcionario</option>
                  <option value={3}>Pasante</option>
                </select>
              </div>
              <div className="col-6 d-flex align-items-end">
                <div className="form-check mb-2">
                  <input type="checkbox" name="activo" className="form-check-input"
                    checked={form.activo}
                    onChange={e => setForm(prev => ({ ...prev, activo: e.target.checked }))}
                    id="chkActivo" />
                  <label className="form-check-label" htmlFor="chkActivo">Cuenta activa</label>
                </div>
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-1" disabled={guardando}>
                {guardando
                  ? <><span className="spinner-border spinner-border-sm"></span> Guardando...</>
                  : <><i className="bi bi-check-lg"></i> Guardar cambios</>}
              </button>
              <Link to="/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
            </div>
          </form>
        </div>
      </div>

      {/* Cambio de contraseña */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-bottom">
          <h6 className="mb-0 fw-semibold"><i className="bi bi-key me-2"></i>Cambiar contraseña</h6>
        </div>
        <div className="card-body p-4">
          {errorContrasena && (
            <div className="alert alert-danger py-2">{errorContrasena}</div>
          )}
          {contrasenaOk && (
            <div className="alert alert-success py-2">Contraseña actualizada correctamente.</div>
          )}
          <form onSubmit={manejarCambioContrasena}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Contraseña actual *</label>
              <input type="password" className="form-control"
                value={formContrasena.contrasenaActual}
                onChange={e => setFormContrasena(prev => ({ ...prev, contrasenaActual: e.target.value }))}
                required />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Nueva contraseña *</label>
              <input type="password" className="form-control"
                value={formContrasena.contrasenaNueva}
                onChange={e => setFormContrasena(prev => ({ ...prev, contrasenaNueva: e.target.value }))}
                required minLength={6} />
            </div>
            <button type="submit" className="btn btn-warning btn-sm d-flex align-items-center gap-1"
              disabled={cambiandoContrasena}>
              {cambiandoContrasena
                ? <><span className="spinner-border spinner-border-sm"></span> Cambiando...</>
                : <><i className="bi bi-key"></i> Cambiar contraseña</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
