import { useEffect, useState } from 'react';
import clienteHttp from '../Servicios/clienteHttp';
import type { Edificio, Piso, Area, Espacio } from '../Tipos/catalogos';
import Cargando from '../Componentes/comunes/Cargando';

type Pestana = 'edificios' | 'pisos' | 'areas' | 'espacios';

export default function PaginaUbicaciones() {
  const [pestana, setPestana] = useState<Pestana>('edificios');

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Ubicaciones</h4>
        <small className="text-muted">Gestión de la jerarquía física: Edificio → Piso → Área / Espacio</small>
      </div>

      {/* Diagrama de jerarquía */}
      <div className="alert alert-light border d-flex align-items-center gap-2 py-2 mb-4" style={{ fontSize: '0.85rem' }}>
        <i className="bi bi-building text-primary"></i>
        <span>Edificio</span>
        <i className="bi bi-arrow-right text-muted"></i>
        <i className="bi bi-layers text-primary"></i>
        <span>Piso</span>
        <i className="bi bi-arrow-right text-muted"></i>
        <i className="bi bi-diagram-2 text-primary"></i>
        <span>Área (organizacional)</span>
        <span className="text-muted mx-1">|</span>
        <i className="bi bi-door-open text-primary"></i>
        <span>Espacio (físico)</span>
      </div>

      <ul className="nav nav-tabs mb-4">
        {([
          { id: 'edificios', label: 'Edificios',  icono: 'bi-building' },
          { id: 'pisos',     label: 'Pisos',       icono: 'bi-layers' },
          { id: 'areas',     label: 'Áreas',       icono: 'bi-diagram-2' },
          { id: 'espacios',  label: 'Espacios',    icono: 'bi-door-open' },
        ] as { id: Pestana; label: string; icono: string }[]).map(p => (
          <li key={p.id} className="nav-item">
            <button
              className={`nav-link d-flex align-items-center gap-1 ${pestana === p.id ? 'active' : ''}`}
              onClick={() => setPestana(p.id)}
            >
              <i className={`bi ${p.icono}`}></i> {p.label}
            </button>
          </li>
        ))}
      </ul>

      {pestana === 'edificios' && <TablaEdificios />}
      {pestana === 'pisos'     && <TablaPisos />}
      {pestana === 'areas'     && <TablaAreas />}
      {pestana === 'espacios'  && <TablaEspacios />}
    </div>
  );
}

// ─── Edificios ────────────────────────────────────────────────────────────────

function TablaEdificios() {
  const [items, setItems] = useState<Edificio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState<Edificio | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    try { const r = await clienteHttp.get<Edificio[]>('/ubicaciones/edificios?soloActivos=false'); setItems(r.data); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', descripcion: '' }); setError(null); };
  const abrirEditar = (e: Edificio) => { setModoNuevo(false); setEditando(e); setForm({ nombre: e.nombre, descripcion: e.descripcion ?? '' }); setError(null); };
  const cancelar = () => { setModoNuevo(false); setEditando(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) await clienteHttp.post('/ubicaciones/edificios', { ...form, activo: true });
      else if (editando) await clienteHttp.put(`/ubicaciones/edificios/${editando.id}`, { ...form, activo: editando.activo });
      cancelar(); await cargar();
    } catch { setError('No se pudo guardar.'); }
    finally { setGuardando(false); }
  };

  if (cargando) return <Cargando />;
  return <TablaUbicacionGenerica items={items} onNuevo={abrirNuevo} onEditar={abrirEditar}
    modoNuevo={modoNuevo} editando={editando} form={form} setForm={setForm}
    error={error} guardando={guardando} onGuardar={guardar} onCancelar={cancelar}
    tituloFormulario="Edificio" conDescripcion />;
}

// ─── Pisos ────────────────────────────────────────────────────────────────────

function TablaPisos() {
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [items, setItems]         = useState<Piso[]>([]);
  const [edificioId, setEdificioId] = useState<number | null>(null);
  const [cargando, setCargando]   = useState(false);
  const [editando, setEditando]   = useState<Piso | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', orden: '0', edificioId: 0 });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    clienteHttp.get<Edificio[]>('/ubicaciones/edificios').then(r => { setEdificios(r.data); if (r.data.length > 0) setEdificioId(r.data[0].id); });
  }, []);

  const cargar = async (eId: number | null) => {
    if (!eId) return;
    setCargando(true);
    try { const r = await clienteHttp.get<Piso[]>(`/ubicaciones/pisos?edificioId=${eId}&soloActivos=false`); setItems(r.data); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(edificioId); }, [edificioId]);

  const abrirNuevo = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', orden: '0', edificioId: edificioId ?? 0 }); setError(null); };
  const abrirEditar = (p: Piso) => { setModoNuevo(false); setEditando(p); setForm({ nombre: p.nombre, orden: String(p.orden), edificioId: p.edificioId }); setError(null); };
  const cancelar = () => { setModoNuevo(false); setEditando(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    setGuardando(true); setError(null);
    try {
      const payload = { nombre: form.nombre, orden: parseInt(form.orden), edificioId: form.edificioId, activo: true };
      if (modoNuevo) await clienteHttp.post('/ubicaciones/pisos', payload);
      else if (editando) await clienteHttp.put(`/ubicaciones/pisos/${editando.id}`, { ...payload, activo: editando.activo });
      cancelar(); await cargar(edificioId);
    } catch { setError('No se pudo guardar.'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <label className="form-label mb-0 fw-semibold small">Edificio:</label>
        <select className="form-select form-select-sm" style={{ width: '220px' }}
          value={edificioId ?? ''} onChange={e => setEdificioId(parseInt(e.target.value))}>
          {edificios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
      </div>
      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-end mb-3">
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
                <i className="bi bi-plus-lg"></i> Nuevo piso
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light"><tr><th>Nombre</th><th>Orden</th><th>Estado</th><th style={{ width: '80px' }}></th></tr></thead>
                <tbody>
                  {items.length === 0 ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin pisos registrados.</td></tr>
                    : items.sort((a, b) => a.orden - b.orden).map(p => (
                      <tr key={p.id} className={editando?.id === p.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{p.nombre}</td>
                        <td><span className="badge bg-light text-dark">{p.orden}</span></td>
                        <td><span className={`badge ${p.activo ? 'bg-success' : 'bg-secondary'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td><button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(p)}><i className="bi bi-pencil"></i></button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white"><h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo piso' : `Editar — ${editando?.nombre}`}</h6></div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Planta Baja" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Orden</label>
                    <input type="number" className="form-control form-control-sm" value={form.orden} onChange={e => setForm(p => ({ ...p, orden: e.target.value }))} />
                    <div className="form-text">0 = Planta Baja, 1 = Piso 1, etc.</div>
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-primary btn-sm" onClick={guardar} disabled={guardando}>
                      {guardando ? <span className="spinner-border spinner-border-sm"></span> : 'Guardar'}
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={cancelar}>Cancelar</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Áreas ────────────────────────────────────────────────────────────────────

function TablaAreas() {
  const [pisos, setPisos]         = useState<Piso[]>([]);
  const [items, setItems]         = useState<Area[]>([]);
  const [pisoId, setPisoId]       = useState<number | null>(null);
  const [cargando, setCargando]   = useState(false);
  const [editando, setEditando]   = useState<Area | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', descripcion: '', pisoId: 0 });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    clienteHttp.get<Piso[]>('/ubicaciones/pisos').then(r => {
      setPisos(r.data);
      if (r.data.length > 0) setPisoId(r.data[0].id);
    });
  }, []);

  const cargar = async (pId: number | null) => {
    if (!pId) return;
    setCargando(true);
    try { const r = await clienteHttp.get<Area[]>(`/ubicaciones/areas?pisoId=${pId}&soloActivos=false`); setItems(r.data); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(pisoId); }, [pisoId]);

  const abrirNuevo = () => {
    if (!pisoId) { setError('Selecciona un piso primero.'); return; }
    setModoNuevo(true); setEditando(null);
    setForm({ nombre: '', descripcion: '', pisoId: pisoId });
    setError(null);
  };
  const abrirEditar = (a: Area) => {
    setModoNuevo(false); setEditando(a);
    setForm({ nombre: a.nombre, descripcion: a.descripcion ?? '', pisoId: a.pisoId });
    setError(null);
  };
  const cancelar = () => { setModoNuevo(false); setEditando(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.pisoId) { setError('No hay piso seleccionado.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) await clienteHttp.post('/ubicaciones/areas', { nombre: form.nombre, descripcion: form.descripcion, pisoId: form.pisoId, activo: true });
      else if (editando) await clienteHttp.put(`/ubicaciones/areas/${editando.id}`, { nombre: form.nombre, descripcion: form.descripcion, pisoId: form.pisoId, activo: editando.activo });
      cancelar(); await cargar(pisoId);
    } catch { setError('No se pudo guardar.'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <label className="form-label mb-0 fw-semibold small">Piso:</label>
        <select className="form-select form-select-sm" style={{ width: '220px' }}
          value={pisoId ?? ''} onChange={e => setPisoId(parseInt(e.target.value))}>
          {pisos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>
      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-end mb-3">
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
                <i className="bi bi-plus-lg"></i> Nueva área
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light"><tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th style={{ width: '80px' }}></th></tr></thead>
                <tbody>
                  {items.length === 0 ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin áreas registradas.</td></tr>
                    : items.map(a => (
                      <tr key={a.id} className={editando?.id === a.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{a.nombre}</td>
                        <td className="text-muted" style={{ fontSize: '0.85rem' }}>{a.descripcion || '—'}</td>
                        <td><span className={`badge ${a.activo ? 'bg-success' : 'bg-secondary'}`}>{a.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td><button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(a)}><i className="bi bi-pencil"></i></button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white"><h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nueva área' : `Editar — ${editando?.nombre}`}</h6></div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Sistemas" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Descripción</label>
                    <input className="form-control form-control-sm" value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-primary btn-sm" onClick={guardar} disabled={guardando}>
                      {guardando ? <span className="spinner-border spinner-border-sm"></span> : 'Guardar'}
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={cancelar}>Cancelar</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Espacios ─────────────────────────────────────────────────────────────────

function TablaEspacios() {
  const [pisos, setPisos]       = useState<Piso[]>([]);
  const [items, setItems]       = useState<Espacio[]>([]);
  const [pisoId, setPisoId]     = useState<number | null>(null);
  const [cargando, setCargando] = useState(false);
  const [editando, setEditando] = useState<Espacio | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]         = useState({ nombre: '', descripcion: '', pisoId: 0 });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]       = useState<string | null>(null);

  useEffect(() => {
    clienteHttp.get<Piso[]>('/ubicaciones/pisos').then(r => { setPisos(r.data); if (r.data.length > 0) setPisoId(r.data[0].id); });
  }, []);

  const cargar = async (pId: number | null) => {
    if (!pId) return;
    setCargando(true);
    try { const r = await clienteHttp.get<Espacio[]>(`/ubicaciones/espacios?pisoId=${pId}&soloActivos=false`); setItems(r.data); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(pisoId); }, [pisoId]);

  const abrirNuevo = () => {
    if (!pisoId) { setError('Selecciona un piso primero.'); return; }
    setModoNuevo(true); setEditando(null);
    setForm({ nombre: '', descripcion: '', pisoId: pisoId });
    setError(null);
  };
  const abrirEditar = (e: Espacio) => {
    setModoNuevo(false); setEditando(e);
    setForm({ nombre: e.nombre, descripcion: e.descripcion ?? '', pisoId: e.pisoId });
    setError(null);
  };
  const cancelar = () => { setModoNuevo(false); setEditando(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.pisoId) { setError('No hay piso seleccionado.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) await clienteHttp.post('/ubicaciones/espacios', { nombre: form.nombre, descripcion: form.descripcion, pisoId: form.pisoId, activo: true });
      else if (editando) await clienteHttp.put(`/ubicaciones/espacios/${editando.id}`, { nombre: form.nombre, descripcion: form.descripcion, pisoId: form.pisoId, activo: editando.activo });
      cancelar(); await cargar(pisoId);
    } catch { setError('No se pudo guardar.'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <label className="form-label mb-0 fw-semibold small">Piso:</label>
        <select className="form-select form-select-sm" style={{ width: '220px' }}
          value={pisoId ?? ''} onChange={e => setPisoId(parseInt(e.target.value))}>
          {pisos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>
      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-end mb-3">
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
                <i className="bi bi-plus-lg"></i> Nuevo espacio
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light"><tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th style={{ width: '80px' }}></th></tr></thead>
                <tbody>
                  {items.length === 0 ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin espacios registrados.</td></tr>
                    : items.map(e => (
                      <tr key={e.id} className={editando?.id === e.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{e.nombre}</td>
                        <td className="text-muted" style={{ fontSize: '0.85rem' }}>{e.descripcion || '—'}</td>
                        <td><span className={`badge ${e.activo ? 'bg-success' : 'bg-secondary'}`}>{e.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td><button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(e)}><i className="bi bi-pencil"></i></button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white"><h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo espacio' : `Editar — ${editando?.nombre}`}</h6></div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Oficina 201" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Descripción</label>
                    <input className="form-control form-control-sm" value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-primary btn-sm" onClick={guardar} disabled={guardando}>
                      {guardando ? <span className="spinner-border spinner-border-sm"></span> : 'Guardar'}
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={cancelar}>Cancelar</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Componente genérico reutilizable para tablas simples ─────────────────────

interface PropsTablaGenerica<T extends { id: number; nombre: string; descripcion?: string; activo: boolean }> {
  items: T[];
  onNuevo: () => void;
  onEditar: (item: T) => void;
  modoNuevo: boolean;
  editando: T | null;
  form: { nombre: string; descripcion: string };
  setForm: React.Dispatch<React.SetStateAction<{ nombre: string; descripcion: string }>>;
  error: string | null;
  guardando: boolean;
  onGuardar: () => void;
  onCancelar: () => void;
  tituloFormulario: string;
  conDescripcion?: boolean;
}

function TablaUbicacionGenerica<T extends { id: number; nombre: string; descripcion?: string; activo: boolean }>({
  items, onNuevo, onEditar, modoNuevo, editando, form, setForm,
  error, guardando, onGuardar, onCancelar, tituloFormulario, conDescripcion,
}: PropsTablaGenerica<T>) {
  return (
    <div className="row g-4">
      <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="text-muted">{items.length} registro(s)</span>
          <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={onNuevo}>
            <i className="bi bi-plus-lg"></i> Nuevo
          </button>
        </div>
        <div className="card border-0 shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                {conDescripcion && <th>Descripción</th>}
                <th>Estado</th>
                <th style={{ width: '80px' }}></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={4} className="text-center text-muted py-4">Sin registros.</td></tr>
              ) : items.map(item => (
                <tr key={item.id} className={editando?.id === item.id ? 'table-primary' : ''}>
                  <td className="fw-semibold">{item.nombre}</td>
                  {conDescripcion && <td className="text-muted" style={{ fontSize: '0.85rem' }}>{item.descripcion || '—'}</td>}
                  <td><span className={`badge ${item.activo ? 'bg-success' : 'bg-secondary'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span></td>
                  <td><button className="btn btn-sm btn-outline-primary" onClick={() => onEditar(item)}><i className="bi bi-pencil"></i></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {(editando || modoNuevo) && (
        <div className="col-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white"><h6 className="mb-0 fw-semibold">{modoNuevo ? `Nuevo ${tituloFormulario}` : `Editar — ${editando?.nombre}`}</h6></div>
            <div className="card-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              <div className="mb-3">
                <label className="form-label fw-semibold small">Nombre *</label>
                <input className="form-control form-control-sm" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} />
              </div>
              {conDescripcion && (
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Descripción</label>
                  <input className="form-control form-control-sm" value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
                </div>
              )}
              <div className="d-flex gap-2">
                <button className="btn btn-primary btn-sm" onClick={onGuardar} disabled={guardando}>
                  {guardando ? <span className="spinner-border spinner-border-sm"></span> : 'Guardar'}
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={onCancelar}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
