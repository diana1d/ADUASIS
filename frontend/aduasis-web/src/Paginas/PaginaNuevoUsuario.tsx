import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { crearUsuario } from '../Servicios/servicioUsuarios';

export default function PaginaNuevoUsuario() {
  const navigate = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    nombreUsuario: '',
    contrasena: '',
    rolId: 2, // Funcionario por defecto
  });

  const manejarCambio = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'rolId' ? parseInt(value) : value }));
  };

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await crearUsuario(form);
      navigate('/usuarios');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg || 'No se pudo crear el usuario.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={{ maxWidth: '560px' }}>
      <div className="d-flex align-items-center gap-2 mb-4">
        <Link to="/usuarios" className="btn btn-sm btn-outline-secondary">
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h4 className="mb-0 fw-bold">Nuevo usuario</h4>
          <small className="text-muted">Crear cuenta de acceso al sistema</small>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle"></i> {error}
        </div>
      )}

      <div className="card border-0 shadow-sm">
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
                <label className="form-label fw-semibold">Nombre de usuario *</label>
                <input name="nombreUsuario" value={form.nombreUsuario} onChange={manejarCambio}
                  className="form-control" required />
                <div className="form-text">Para iniciar sesión (sin espacios)</div>
              </div>
              <div className="col-6">
                <label className="form-label fw-semibold">Contraseña *</label>
                <input name="contrasena" type="password" value={form.contrasena} onChange={manejarCambio}
                  className="form-control" required minLength={6} />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Rol *</label>
                <select name="rolId" value={form.rolId} onChange={manejarCambio} className="form-select">
                  <option value={1}>Administrador</option>
                  <option value={2}>Funcionario</option>
                  <option value={3}>Pasante</option>
                </select>
                <div className="form-text">
                  {form.rolId === 2 && 'Funcionario: solo puede crear tickets y ver ubicaciones.'}
                  {form.rolId === 3 && 'Pasante: acceso técnico a activos, mantenimientos y tickets.'}
                  {form.rolId === 1 && 'Administrador: acceso completo al sistema.'}
                </div>
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-1" disabled={guardando}>
                {guardando
                  ? <><span className="spinner-border spinner-border-sm"></span> Guardando...</>
                  : <><i className="bi bi-check-lg"></i> Crear usuario</>}
              </button>
              <Link to="/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
