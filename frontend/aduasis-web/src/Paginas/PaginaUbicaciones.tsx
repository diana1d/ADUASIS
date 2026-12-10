import { useEffect, useState, useCallback } from 'react';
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

      <div className="d-flex align-items-center gap-2 py-2 mb-4 px-3 rounded" style={{ fontSize: '0.85rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1' }}>
        <i className="bi bi-building text-primary"></i><span>Edificio</span>
        <i className="bi bi-arrow-right" style={{color:'#475569'}}></i>
        <i className="bi bi-layers text-primary"></i><span>Piso</span>
        <i className="bi bi-arrow-right" style={{color:'#475569'}}></i>
        <i className="bi bi-diagram-2 text-primary"></i><span>Área (organizacional)</span>
        <span style={{color:'#475569'}} className="mx-1">|</span>
        <i className="bi bi-door-open text-primary"></i><span>Espacio (físico)</span>
      </div>

      <ul className="nav nav-tabs mb-4">
        {([
          { id: 'edificios', label: 'Edificios', icono: 'bi-building' },
          { id: 'pisos',     label: 'Pisos',     icono: 'bi-layers' },
          { id: 'areas',     label: 'Áreas',     icono: 'bi-diagram-2' },
          { id: 'espacios',  label: 'Espacios',  icono: 'bi-door-open' },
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
  const [items, setItems]         = useState<Edificio[]>([]);
  const [cargando, setCargando]   = useState(true);
  const [editando, setEditando]   = useState<Edificio | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', descripcion: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const r = await clienteHttp.get<Edificio[]>('/ubicaciones/edificios?soloActivos=false');
      setItems(r.data);
    } catch {
      setError('No se pudieron cargar los edificios.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirNuevo  = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', descripcion: '' }); setError(null); };
  const abrirEditar = (e: Edificio) => { setModoNuevo(false); setEditando(e); setForm({ nombre: e.nombre, descripcion: e.descripcion ?? '' }); setError(null); };
  const cancelar    = () => { setModoNuevo(false); setEditando(null); setError(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) {
        await clienteHttp.post('/ubicaciones/edificios', { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null });
      } else if (editando) {
        await clienteHttp.put(`/ubicaciones/edificios/${editando.id}`, { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null, activo: editando.activo });
      }
      cancelar();
      await cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg ?? 'No se pudo guardar. Verifica que el nombre no esté repetido.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar este edificio?')) return;
    try { await clienteHttp.delete(`/ubicaciones/edificios/${id}`); await cargar(); }
    catch { alert('No se pudo eliminar. Puede tener pisos asociados.'); }
  };

  if (cargando) return <Cargando />;

  return (
    <div className="row g-4">
      <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="text-muted small">{items.length} registro(s)</span>
          <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg"></i> Nuevo edificio
          </button>
        </div>
        <div className="card border-0 shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="">
              <tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th style={{ width: '100px' }}></th></tr>
            </thead>
            <tbody>
              {items.length === 0
                ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin edificios registrados.</td></tr>
                : items.map(item => (
                  <tr key={item.id} className={editando?.id === item.id ? 'table-primary' : ''}>
                    <td className="fw-semibold">{item.nombre}</td>
                    <td className="text-muted small">{item.descripcion || '—'}</td>
                    <td><span className={`badge ${item.activo ? 'bg-success' : 'bg-secondary'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(item)} title="Editar"><i className="bi bi-pencil"></i></button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(item.id)} title="Eliminar"><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      {(editando || modoNuevo) && (
        <div className="col-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header">
              <h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo edificio' : `Editar — ${editando?.nombre}`}</h6>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              <div className="mb-3">
                <label className="form-label fw-semibold small">Nombre *</label>
                <input className="form-control form-control-sm" value={form.nombre}
                  onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Sede Central" />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Descripción</label>
                <input className="form-control form-control-sm" value={form.descripcion}
                  onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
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
  );
}

// ─── Pisos ────────────────────────────────────────────────────────────────────

function TablaPisos() {
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [items, setItems]         = useState<Piso[]>([]);
  const [edificioId, setEdificioId] = useState<number>(0);
  const [cargandoEdificios, setCargandoEdificios] = useState(true);
  const [cargando, setCargando]   = useState(false);
  const [editando, setEditando]   = useState<Piso | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', orden: '0' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  // Paso 1: cargar edificios primero
  useEffect(() => {
    setCargandoEdificios(true);
    clienteHttp.get<Edificio[]>('/ubicaciones/edificios?soloActivos=false')
      .then(r => {
        setEdificios(r.data);
        if (r.data.length > 0) setEdificioId(r.data[0].id);
      })
      .finally(() => setCargandoEdificios(false));
  }, []);

  // Paso 2: cuando edificioId cambia (y es válido), cargar pisos
  const cargar = useCallback(async (eId: number) => {
    if (!eId) return;
    setCargando(true);
    try {
      const r = await clienteHttp.get<Piso[]>(`/ubicaciones/pisos?edificioId=${eId}&soloActivos=false`);
      setItems(r.data);
    } catch {
      setError('No se pudieron cargar los pisos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (edificioId > 0) cargar(edificioId);
  }, [edificioId, cargar]);

  const abrirNuevo  = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', orden: '0' }); setError(null); };
  const abrirEditar = (p: Piso) => { setModoNuevo(false); setEditando(p); setForm({ nombre: p.nombre, orden: String(p.orden) }); setError(null); };
  const cancelar    = () => { setModoNuevo(false); setEditando(null); setError(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!edificioId) { setError('Selecciona un edificio.'); return; }
    setGuardando(true); setError(null);
    try {
      const payload = { nombre: form.nombre.trim(), orden: parseInt(form.orden) || 0, edificioId };
      if (modoNuevo) {
        await clienteHttp.post('/ubicaciones/pisos', payload);
      } else if (editando) {
        await clienteHttp.put(`/ubicaciones/pisos/${editando.id}`, { ...payload, activo: editando.activo });
      }
      cancelar();
      await cargar(edificioId);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg ?? 'No se pudo guardar. Verifica que el nombre no esté repetido en este edificio.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar este piso?')) return;
    try { await clienteHttp.delete(`/ubicaciones/pisos/${id}`); await cargar(edificioId); }
    catch { alert('No se pudo eliminar. Puede tener áreas o espacios asociados.'); }
  };

  if (cargandoEdificios) return <Cargando />;

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <label className="form-label mb-0 fw-semibold small">Edificio:</label>
        <select className="form-select form-select-sm" style={{ width: '260px' }}
          value={edificioId} onChange={e => setEdificioId(parseInt(e.target.value))}>
          {edificios.length === 0
            ? <option value={0}>— Sin edificios —</option>
            : edificios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
      </div>

      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-muted small">{items.length} registro(s)</span>
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                onClick={abrirNuevo} disabled={!edificioId}>
                <i className="bi bi-plus-lg"></i> Nuevo piso
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="">
                  <tr><th>Nombre</th><th>Orden</th><th>Estado</th><th style={{ width: '100px' }}></th></tr>
                </thead>
                <tbody>
                  {items.length === 0
                    ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin pisos registrados para este edificio.</td></tr>
                    : [...items].sort((a, b) => a.orden - b.orden).map(p => (
                      <tr key={p.id} className={editando?.id === p.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{p.nombre}</td>
                        <td><span className="badge  border">{p.orden}</span></td>
                        <td><span className={`badge ${p.activo ? 'bg-success' : 'bg-secondary'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(p)} title="Editar"><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p.id)} title="Eliminar"><i className="bi bi-trash"></i></button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header">
                  <h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo piso' : `Editar — ${editando?.nombre}`}</h6>
                </div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre}
                      onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Planta Baja" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Orden</label>
                    <input type="number" className="form-control form-control-sm" value={form.orden}
                      onChange={e => setForm(p => ({ ...p, orden: e.target.value }))} min={0} />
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
  const [pisoId, setPisoId]       = useState<number>(0);
  const [cargandoPisos, setCargandoPisos] = useState(true);
  const [cargando, setCargando]   = useState(false);
  const [editando, setEditando]   = useState<Area | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', descripcion: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    setCargandoPisos(true);
    clienteHttp.get<Piso[]>('/ubicaciones/pisos?soloActivos=false')
      .then(r => {
        setPisos(r.data);
        if (r.data.length > 0) setPisoId(r.data[0].id);
      })
      .finally(() => setCargandoPisos(false));
  }, []);

  const cargar = useCallback(async (pId: number) => {
    if (!pId) return;
    setCargando(true);
    try {
      const r = await clienteHttp.get<Area[]>(`/ubicaciones/areas?pisoId=${pId}&soloActivos=false`);
      setItems(r.data);
    } catch {
      setError('No se pudieron cargar las áreas.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (pisoId > 0) cargar(pisoId);
  }, [pisoId, cargar]);

  const abrirNuevo  = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', descripcion: '' }); setError(null); };
  const abrirEditar = (a: Area) => { setModoNuevo(false); setEditando(a); setForm({ nombre: a.nombre, descripcion: a.descripcion ?? '' }); setError(null); };
  const cancelar    = () => { setModoNuevo(false); setEditando(null); setError(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!pisoId) { setError('Selecciona un piso.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) {
        await clienteHttp.post('/ubicaciones/areas', { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null, pisoId });
      } else if (editando) {
        await clienteHttp.put(`/ubicaciones/areas/${editando.id}`, { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null, pisoId, activo: editando.activo });
      }
      cancelar();
      await cargar(pisoId);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg ?? 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar esta área?')) return;
    try { await clienteHttp.delete(`/ubicaciones/areas/${id}`); await cargar(pisoId); }
    catch { alert('No se pudo eliminar.'); }
  };

  if (cargandoPisos) return <Cargando />;

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-3">
        <label className="form-label mb-0 fw-semibold small">Piso:</label>
        <select className="form-select form-select-sm" style={{ width: '220px' }}
          value={pisoId} onChange={e => setPisoId(parseInt(e.target.value))}>
          {pisos.length === 0
            ? <option value={0}>— Sin pisos —</option>
            : pisos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>

      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-muted small">{items.length} registro(s)</span>
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                onClick={abrirNuevo} disabled={!pisoId}>
                <i className="bi bi-plus-lg"></i> Nueva área
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="">
                  <tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th style={{ width: '100px' }}></th></tr>
                </thead>
                <tbody>
                  {items.length === 0
                    ? <tr><td colSpan={4} className="text-center text-muted py-4">Sin áreas registradas para este piso.</td></tr>
                    : items.map(a => (
                      <tr key={a.id} className={editando?.id === a.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{a.nombre}</td>
                        <td className="text-muted small">{a.descripcion || '—'}</td>
                        <td><span className={`badge ${a.activo ? 'bg-success' : 'bg-secondary'}`}>{a.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(a)} title="Editar"><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(a.id)} title="Eliminar"><i className="bi bi-trash"></i></button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header">
                  <h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nueva área' : `Editar — ${editando?.nombre}`}</h6>
                </div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre}
                      onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Sistemas" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Descripción</label>
                    <input className="form-control form-control-sm" value={form.descripcion}
                      onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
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
  const [pisos, setPisos]         = useState<Piso[]>([]);
  const [areas, setAreas]         = useState<Area[]>([]);
  const [items, setItems]         = useState<Espacio[]>([]);
  const [pisoId, setPisoId]       = useState<number>(0);
  const [cargandoPisos, setCargandoPisos] = useState(true);
  const [cargando, setCargando]   = useState(false);
  const [editando, setEditando]   = useState<Espacio | null>(null);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [form, setForm]           = useState({ nombre: '', descripcion: '', areaId: 0 });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    setCargandoPisos(true);
    clienteHttp.get<Piso[]>('/ubicaciones/pisos?soloActivos=false')
      .then(r => {
        setPisos(r.data);
        if (r.data.length > 0) setPisoId(r.data[0].id);
      })
      .finally(() => setCargandoPisos(false));
  }, []);

  // Cargar áreas cuando cambia el piso
  useEffect(() => {
    if (!pisoId) return;
    clienteHttp.get<Area[]>(`/ubicaciones/areas?pisoId=${pisoId}&soloActivos=false`)
      .then(r => { setAreas(r.data); setForm(p => ({ ...p, areaId: r.data[0]?.id ?? 0 })); })
      .catch(() => setAreas([]));
  }, [pisoId]);

  const cargar = useCallback(async (pId: number) => {
    if (!pId) return;
    setCargando(true);
    try {
      const r = await clienteHttp.get<Espacio[]>(`/ubicaciones/espacios?pisoId=${pId}&soloActivos=false`);
      setItems(r.data);
    } catch {
      setError('No se pudieron cargar los espacios.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (pisoId > 0) cargar(pisoId);
  }, [pisoId, cargar]);

  const abrirNuevo  = () => { setModoNuevo(true); setEditando(null); setForm({ nombre: '', descripcion: '', areaId: areas[0]?.id ?? 0 }); setError(null); };
  const abrirEditar = (e: Espacio) => { setModoNuevo(false); setEditando(e); setForm({ nombre: e.nombre, descripcion: e.descripcion ?? '', areaId: (e as unknown as { areaId?: number }).areaId ?? 0 }); setError(null); };
  const cancelar    = () => { setModoNuevo(false); setEditando(null); setError(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!pisoId) { setError('Selecciona un piso.'); return; }
    setGuardando(true); setError(null);
    try {
      const payload = { nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || null, pisoId, areaId: form.areaId || null };
      if (modoNuevo) {
        await clienteHttp.post('/ubicaciones/espacios', payload);
      } else if (editando) {
        await clienteHttp.put(`/ubicaciones/espacios/${editando.id}`, { ...payload, activo: editando.activo });
      }
      cancelar();
      await cargar(pisoId);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(msg ?? 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar este espacio?')) return;
    try { await clienteHttp.delete(`/ubicaciones/espacios/${id}`); await cargar(pisoId); }
    catch { alert('No se pudo eliminar.'); }
  };

  if (cargandoPisos) return <Cargando />;

  return (
    <div>
      <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
        <div className="d-flex align-items-center gap-2">
          <label className="form-label mb-0 fw-semibold small">Piso:</label>
          <select className="form-select form-select-sm" style={{ width: '180px' }}
            value={pisoId} onChange={e => setPisoId(parseInt(e.target.value))}>
            {pisos.length === 0
              ? <option value={0}>— Sin pisos —</option>
              : pisos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
      </div>

      {cargando ? <Cargando /> : (
        <div className="row g-4">
          <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-muted small">{items.length} registro(s)</span>
              <button className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                onClick={abrirNuevo} disabled={!pisoId}>
                <i className="bi bi-plus-lg"></i> Nuevo espacio
              </button>
            </div>
            <div className="card border-0 shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="">
                  <tr><th>Nombre</th><th>Área</th><th>Descripción</th><th>Estado</th><th style={{ width: '100px' }}></th></tr>
                </thead>
                <tbody>
                  {items.length === 0
                    ? <tr><td colSpan={5} className="text-center text-muted py-4">Sin espacios registrados para este piso.</td></tr>
                    : items.map(e => (
                      <tr key={e.id} className={editando?.id === e.id ? 'table-primary' : ''}>
                        <td className="fw-semibold">{e.nombre}</td>
                        <td className="text-muted small">{(e as unknown as { areaNombre?: string }).areaNombre ?? '—'}</td>
                        <td className="text-muted small">{e.descripcion || '—'}</td>
                        <td><span className={`badge ${e.activo ? 'bg-success' : 'bg-secondary'}`}>{e.activo ? 'Activo' : 'Inactivo'}</span></td>
                        <td className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(e)} title="Editar"><i className="bi bi-pencil"></i></button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(e.id)} title="Eliminar"><i className="bi bi-trash"></i></button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
          {(editando || modoNuevo) && (
            <div className="col-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header">
                  <h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo espacio' : `Editar — ${editando?.nombre}`}</h6>
                </div>
                <div className="card-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre *</label>
                    <input className="form-control form-control-sm" value={form.nombre}
                      onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Puesto 01" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Área</label>
                    <select className="form-select form-select-sm" value={form.areaId}
                      onChange={e => setForm(p => ({ ...p, areaId: parseInt(e.target.value) }))}>
                      <option value={0}>— Sin área —</option>
                      {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Descripción</label>
                    <input className="form-control form-control-sm" value={form.descripcion}
                      onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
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

