import { useEffect, useState, useCallback } from 'react';
import clienteHttp from '../Servicios/clienteHttp';
import Cargando from '../Componentes/comunes/Cargando';

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface Parametro {
  id: number;
  clave: string;
  valor: string;
  descripcion: string;
  grupo: string;
}

interface PermisoRol {
  id: number;
  rolId: number;
  nombreRol: string;
  moduloId: number;
  nombreModulo: string;
  codigoModulo: string;
  puedeVer: boolean;
  puedeCrear: boolean;
  puedeEditar: boolean;
  puedeEliminar: boolean;
}

interface Modulo {
  id: number;
  codigo: string;
  nombre: string;
  icono: string;
  ruta?: string;
  orden: number;
  activo: boolean;
}

type Pestana = 'institucion' | 'planillas' | 'permisos' | 'modulos' | 'contrasena';

export default function PaginaConfiguracion() {
  const [pestana, setPestana] = useState<Pestana>('institucion');

  const tabs: { id: Pestana; label: string; icono: string }[] = [
    { id: 'institucion', label: 'Institución',     icono: 'bi-building' },
    { id: 'planillas',   label: 'Planillas',        icono: 'bi-file-earmark-text' },
    { id: 'permisos',    label: 'Permisos por Rol', icono: 'bi-shield-check' },
    { id: 'modulos',     label: 'Módulos',          icono: 'bi-grid' },
    { id: 'contrasena',  label: 'Contraseña',       icono: 'bi-key' },
  ];

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Configuración</h4>
        <small className="text-muted">Administración general del sistema</small>
      </div>

      <ul className="nav nav-tabs mb-4">
        {tabs.map(t => (
          <li key={t.id} className="nav-item">
            <button
              className={`nav-link d-flex align-items-center gap-2 ${pestana === t.id ? 'active' : ''}`}
              onClick={() => setPestana(t.id)}
            >
              <i className={`bi ${t.icono}`}></i> {t.label}
            </button>
          </li>
        ))}
      </ul>

      {pestana === 'institucion' && <SeccionParametros grupo="Institución" />}
      {pestana === 'planillas'   && <SeccionParametros grupo="Planillas" />}
      {pestana === 'permisos'    && <SeccionPermisos />}
      {pestana === 'modulos'     && <SeccionModulos />}
      {pestana === 'contrasena'  && <SeccionContrasena />}
    </div>
  );
}

// ── Sección: Parámetros (Institución / Planillas) ─────────────────────────────

function SeccionParametros({ grupo }: { grupo: string }) {
  const [items, setItems]       = useState<Parametro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState<string | null>(null);
  const [valorTemp, setValorTemp] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito]       = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const r = await clienteHttp.get<Parametro[]>('/configuracion/parametros');
      setItems(r.data.filter(p => p.grupo === grupo));
    } finally {
      setCargando(false);
    }
  }, [grupo]);

  useEffect(() => { cargar(); }, [cargar]);

  const iniciarEdicion = (p: Parametro) => {
    setEditando(p.clave);
    setValorTemp(p.valor);
    setExito(null);
  };

  const guardar = async (clave: string) => {
    setGuardando(true);
    try {
      await clienteHttp.put(`/configuracion/parametros/${clave}`, { valor: valorTemp });
      setEditando(null);
      setExito('Guardado correctamente.');
      await cargar();
      setTimeout(() => setExito(null), 3000);
    } catch {
      alert('No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  return (
    <div className="card border-0 shadow-sm" style={{ maxWidth: '700px' }}>
      <div className="card-header bg-white">
        <h6 className="mb-0 fw-semibold">Parámetros — {grupo}</h6>
      </div>
      <div className="card-body">
        {exito && <div className="alert alert-success py-2 small">{exito}</div>}
        {items.map(p => (
          <div key={p.clave} className="mb-4">
            <label className="form-label fw-semibold small">{p.descripcion}</label>
            {editando === p.clave ? (
              <div className="d-flex gap-2">
                <input className="form-control form-control-sm" value={valorTemp}
                  onChange={e => setValorTemp(e.target.value)}
                  autoFocus />
                <button className="btn btn-primary btn-sm" onClick={() => guardar(p.clave)} disabled={guardando}>
                  {guardando ? <span className="spinner-border spinner-border-sm"></span> : 'Guardar'}
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditando(null)}>
                  Cancelar
                </button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <span className="border rounded px-3 py-1 bg-light flex-grow-1 small">{p.valor}</span>
                <button className="btn btn-sm btn-outline-primary" onClick={() => iniciarEdicion(p)}>
                  <i className="bi bi-pencil"></i>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Sección: Permisos por Rol ─────────────────────────────────────────────────

function SeccionPermisos() {
  const [permisos, setPermisos] = useState<PermisoRol[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState<string | null>(null);
  const [exito, setExito]       = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const r = await clienteHttp.get<PermisoRol[]>('/configuracion/permisos-rol');
      setPermisos(r.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const togglePermiso = async (p: PermisoRol, campo: keyof Pick<PermisoRol, 'puedeVer' | 'puedeCrear' | 'puedeEditar' | 'puedeEliminar'>) => {
    // El Administrador siempre tiene acceso total — no se puede modificar
    if (p.nombreRol === 'Administrador') return;

    const clave = `${p.rolId}-${p.moduloId}-${campo}`;
    setGuardando(clave);
    try {
      await clienteHttp.put('/configuracion/permisos-rol', {
        rolId:         p.rolId,
        moduloId:      p.moduloId,
        puedeVer:      campo === 'puedeVer'      ? !p.puedeVer      : p.puedeVer,
        puedeCrear:    campo === 'puedeCrear'    ? !p.puedeCrear    : p.puedeCrear,
        puedeEditar:   campo === 'puedeEditar'   ? !p.puedeEditar   : p.puedeEditar,
        puedeEliminar: campo === 'puedeEliminar' ? !p.puedeEliminar : p.puedeEliminar,
      });
      setExito('Permisos actualizados.');
      await cargar();
      setTimeout(() => setExito(null), 2000);
    } catch {
      alert('No se pudo actualizar el permiso.');
    } finally {
      setGuardando(null);
    }
  };

  if (cargando) return <Cargando />;

  // Agrupar por rol
  const roles = [...new Set(permisos.map(p => p.nombreRol))];

  return (
    <div>
      {exito && <div className="alert alert-success py-2 small mb-3">{exito}</div>}
      <p className="text-muted small mb-3">
        <i className="bi bi-info-circle me-1"></i>
        Los permisos del Administrador no pueden modificarse. Haz clic en los iconos para activar/desactivar.
      </p>
      {roles.map(rol => {
        const permisosRol = permisos.filter(p => p.nombreRol === rol);
        const esAdmin     = rol === 'Administrador';
        return (
          <div key={rol} className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white d-flex align-items-center gap-2">
              <span className={`badge ${esAdmin ? 'bg-danger' : rol === 'Pasante' ? 'bg-primary' : 'bg-secondary'}`}>
                {rol}
              </span>
              <span className="text-muted small">{permisosRol.length} módulos</span>
            </div>
            <div className="card-body p-0">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Módulo</th>
                    <th className="text-center" style={{ width: '80px' }}>Ver</th>
                    <th className="text-center" style={{ width: '80px' }}>Crear</th>
                    <th className="text-center" style={{ width: '80px' }}>Editar</th>
                    <th className="text-center" style={{ width: '80px' }}>Eliminar</th>
                  </tr>
                </thead>
                <tbody>
                  {permisosRol.map(p => (
                    <tr key={p.id}>
                      <td className="small fw-semibold">
                        <i className="bi bi-circle-fill me-2" style={{ fontSize: '0.5rem', color: '#6c757d' }}></i>
                        {p.nombreModulo}
                      </td>
                      {(['puedeVer', 'puedeCrear', 'puedeEditar', 'puedeEliminar'] as const).map(campo => {
                        const activo = p[campo];
                        const clave  = `${p.rolId}-${p.moduloId}-${campo}`;
                        return (
                          <td key={campo} className="text-center">
                            <button
                              className={`btn btn-sm border-0 p-0 ${esAdmin ? 'opacity-50' : ''}`}
                              onClick={() => togglePermiso(p, campo)}
                              disabled={esAdmin || guardando === clave}
                              title={esAdmin ? 'El Administrador siempre tiene acceso total' : (activo ? 'Desactivar' : 'Activar')}
                            >
                              {guardando === clave
                                ? <span className="spinner-border spinner-border-sm"></span>
                                : <i className={`bi ${activo ? 'bi-check-circle-fill text-success' : 'bi-x-circle text-secondary'}`} style={{ fontSize: '1.1rem' }}></i>
                              }
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Sección: Módulos ──────────────────────────────────────────────────────────

function SeccionModulos() {
  const [modulos, setModulos]   = useState<Modulo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [toggling, setToggling] = useState<number | null>(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const r = await clienteHttp.get<Modulo[]>('/configuracion/modulos');
      setModulos(r.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const toggleModulo = async (id: number, nombre: string) => {
    setToggling(id);
    try {
      await clienteHttp.put(`/configuracion/modulos/${id}/activo`, {});
      await cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      alert(msg ?? `No se pudo cambiar el estado de ${nombre}.`);
    } finally {
      setToggling(null);
    }
  };

  if (cargando) return <Cargando />;

  return (
    <div className="card border-0 shadow-sm" style={{ maxWidth: '600px' }}>
      <div className="card-header bg-white">
        <h6 className="mb-0 fw-semibold">Módulos del sistema</h6>
      </div>
      <div className="card-body p-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Módulo</th>
              <th>Ruta</th>
              <th className="text-center" style={{ width: '100px' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {modulos.map(m => {
              const fijo = m.codigo === 'panel' || m.codigo === 'configuracion';
              return (
                <tr key={m.id}>
                  <td>
                    <i className={`bi ${m.icono} me-2 text-primary`}></i>
                    <span className="fw-semibold small">{m.nombre}</span>
                    {fijo && <span className="badge bg-light text-muted border ms-2 small">Fijo</span>}
                  </td>
                  <td className="text-muted small">{m.ruta ?? '—'}</td>
                  <td className="text-center">
                    {fijo ? (
                      <span className="badge bg-success">Activo</span>
                    ) : (
                      <button
                        className={`btn btn-sm ${m.activo ? 'btn-success' : 'btn-outline-secondary'}`}
                        onClick={() => toggleModulo(m.id, m.nombre)}
                        disabled={toggling === m.id}
                        style={{ minWidth: '80px' }}
                      >
                        {toggling === m.id
                          ? <span className="spinner-border spinner-border-sm"></span>
                          : m.activo ? 'Activo' : 'Inactivo'
                        }
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Sección: Cambiar contraseña ───────────────────────────────────────────────

function SeccionContrasena() {
  const [form, setForm] = useState({
    contrasenaActual: '',
    nuevaContrasena: '',
    confirmar: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [exito, setExito]         = useState<string | null>(null);

  const guardar = async () => {
    setError(null); setExito(null);
    if (!form.contrasenaActual)       { setError('Ingresa tu contraseña actual.'); return; }
    if (form.nuevaContrasena.length < 8) { setError('La nueva contraseña debe tener al menos 8 caracteres.'); return; }
    if (form.nuevaContrasena !== form.confirmar) { setError('Las contraseñas no coinciden.'); return; }

    setGuardando(true);
    try {
      await clienteHttp.put('/configuracion/cambiar-contrasena', {
        contrasenaActual: form.contrasenaActual,
        nuevaContrasena:  form.nuevaContrasena,
      });
      setExito('Contraseña actualizada correctamente.');
      setForm({ contrasenaActual: '', nuevaContrasena: '', confirmar: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg ?? 'No se pudo actualizar la contraseña.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm" style={{ maxWidth: '450px' }}>
      <div className="card-header bg-white">
        <h6 className="mb-0 fw-semibold">Cambiar mi contraseña</h6>
      </div>
      <div className="card-body">
        {error  && <div className="alert alert-danger  py-2 small">{error}</div>}
        {exito  && <div className="alert alert-success py-2 small">{exito}</div>}

        <div className="mb-3">
          <label className="form-label fw-semibold small">Contraseña actual *</label>
          <input type="password" className="form-control" value={form.contrasenaActual}
            onChange={e => setForm(p => ({ ...p, contrasenaActual: e.target.value }))} />
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold small">Nueva contraseña *</label>
          <input type="password" className="form-control" value={form.nuevaContrasena}
            onChange={e => setForm(p => ({ ...p, nuevaContrasena: e.target.value }))} />
          <div className="form-text">Mínimo 8 caracteres.</div>
        </div>
        <div className="mb-4">
          <label className="form-label fw-semibold small">Confirmar nueva contraseña *</label>
          <input type="password" className="form-control" value={form.confirmar}
            onChange={e => setForm(p => ({ ...p, confirmar: e.target.value }))} />
        </div>

        <button className="btn btn-primary w-100" onClick={guardar} disabled={guardando}>
          {guardando
            ? <><span className="spinner-border spinner-border-sm me-2"></span>Actualizando...</>
            : <><i className="bi bi-key me-1"></i>Actualizar contraseña</>
          }
        </button>
      </div>
    </div>
  );
}
