import { useEffect, useState } from 'react';
import clienteHttp from '../Servicios/clienteHttp';
import type { Marca, ModeloActivo } from '../Tipos/catalogos';
import Cargando from '../Componentes/comunes/Cargando';

type Pestana = 'tipos' | 'marcas' | 'modelos' | 'estados';

export default function PaginaCatalogos() {
  const [pestana, setPestana] = useState<Pestana>('tipos');

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Catálogos</h4>
        <small className="text-muted">Gestión de valores de referencia del sistema</small>
      </div>

      <ul className="nav nav-tabs mb-4">
        {([
          { id: 'tipos',   label: 'Tipos de activo', icono: 'bi-tag' },
          { id: 'marcas',  label: 'Marcas',           icono: 'bi-bookmark' },
          { id: 'modelos', label: 'Modelos',           icono: 'bi-cpu' },
          { id: 'estados', label: 'Estados',           icono: 'bi-circle-half' },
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

      {pestana === 'tipos'   && <TablaSimple endpoint="/catalogos/tipos-activo"  campos={['nombre', 'descripcion']} etiquetas={{ nombre: 'Nombre', descripcion: 'Descripción' }} titulo="tipo de activo" />}
      {pestana === 'marcas'  && <TablaSimple endpoint="/catalogos/marcas"         campos={['nombre']}                etiquetas={{ nombre: 'Nombre' }}                             titulo="marca" />}
      {pestana === 'modelos' && <TablaModelos />}
      {pestana === 'estados' && <TablaSimple endpoint="/catalogos/estados-activo" campos={['nombre', 'descripcion']} etiquetas={{ nombre: 'Nombre', descripcion: 'Descripción' }} titulo="estado de activo" />}
    </div>
  );
}

// ─── Tabla genérica para catálogos simples ────────────────────────────────────

interface ItemCatalogo {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

interface PropsTablaSimple {
  endpoint: string;
  campos: string[];
  etiquetas: Record<string, string>;
  titulo: string;
}

function TablaSimple({ endpoint, campos, etiquetas, titulo }: PropsTablaSimple) {
  const [items, setItems]           = useState<ItemCatalogo[]>([]);
  const [cargando, setCargando]     = useState(true);
  const [editando, setEditando]     = useState<ItemCatalogo | null>(null);
  const [form, setForm]             = useState<Record<string, string>>({});
  const [guardando, setGuardando]   = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [modoNuevo, setModoNuevo]   = useState(false);

  const cargar = async () => {
    setCargando(true);
    try {
      // soloActivos=false para ver todos los registros en la página de administración
      const r = await clienteHttp.get<ItemCatalogo[]>(`${endpoint}?soloActivos=false`);
      setItems(r.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, [endpoint]);

  const abrirNuevo = () => {
    setModoNuevo(true);
    setEditando(null);
    setForm(Object.fromEntries(campos.map(c => [c, ''])));
    setError(null);
  };

  const abrirEditar = (item: ItemCatalogo) => {
    setModoNuevo(false);
    setEditando(item);
    setForm(Object.fromEntries(campos.map(c => [c, (item as unknown as Record<string, unknown>)[c] as string ?? ''])));
    setError(null);
  };

  const cancelar = () => { setModoNuevo(false); setEditando(null); setForm({}); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) {
        await clienteHttp.post(endpoint, { ...form, activo: true });
      } else if (editando) {
        await clienteHttp.put(`${endpoint}/${editando.id}`, { ...form, activo: editando.activo });
      }
      cancelar();
      await cargar();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) setError('Ya existe un registro con ese nombre.');
      else if (status === 500) setError('Error en el servidor. Es posible que el nombre ya exista.');
      else setError('No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const toggleActivo = async (item: ItemCatalogo) => {
    try {
      await clienteHttp.put(`${endpoint}/${item.id}`, {
        ...Object.fromEntries(campos.map(c => [c, (item as unknown as Record<string, unknown>)[c] ?? ''])),
        activo: !item.activo,
      });
      await cargar();
    } catch {
      alert('No se pudo cambiar el estado.');
    }
  };

  const eliminar = async (item: ItemCatalogo) => {
    if (!confirm(`¿Eliminar "${item.nombre}"? Esta acción lo desactivará.`)) return;
    try {
      await clienteHttp.delete(`${endpoint}/${item.id}`);
      await cargar();
    } catch {
      alert('No se pudo eliminar. Es posible que esté en uso.');
    }
  };

  if (cargando) return <Cargando />;

  return (
    <div className="row g-4">
      <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="text-muted">{items.length} registro(s)</span>
          <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg"></i> Nuevo
          </button>
        </div>
        <div className="card border-0 shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                {campos.includes('descripcion') && <th>Descripción</th>}
                <th>Estado</th>
                <th style={{ width: '100px' }}></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={4} className="text-center text-muted py-4">Sin registros.</td></tr>
              ) : items.map(item => (
                <tr key={item.id} className={editando?.id === item.id ? 'table-primary' : ''}>
                  <td className="fw-semibold">{item.nombre}</td>
                  {campos.includes('descripcion') && (
                    <td className="text-muted" style={{ fontSize: '0.85rem' }}>{item.descripcion || '—'}</td>
                  )}
                  <td>
                    <span className={`badge ${item.activo ? 'bg-success' : 'bg-secondary'}`}>
                      {item.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(item)} title="Editar">
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className={`btn btn-sm ${item.activo ? 'btn-outline-secondary' : 'btn-outline-success'}`}
                        onClick={() => toggleActivo(item)}
                        title={item.activo ? 'Desactivar' : 'Activar'}
                      >
                        <i className={`bi ${item.activo ? 'bi-toggle-on' : 'bi-toggle-off'}`}></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(item)} title="Eliminar">
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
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
            <div className="card-header bg-white border-bottom">
              <h6 className="mb-0 fw-semibold">
                {modoNuevo ? `Nuevo ${titulo}` : `Editar — ${editando?.nombre}`}
              </h6>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              {campos.map(campo => (
                <div key={campo} className="mb-3">
                  <label className="form-label fw-semibold small">{etiquetas[campo]}</label>
                  <input
                    className="form-control form-control-sm"
                    value={form[campo] || ''}
                    onChange={e => setForm(prev => ({ ...prev, [campo]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="d-flex gap-2 mt-3">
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

// ─── Tabla especial para Modelos (depende de Marca) ───────────────────────────

function TablaModelos() {
  const [marcas, setMarcas]         = useState<Marca[]>([]);
  const [modelos, setModelos]       = useState<ModeloActivo[]>([]);
  const [marcaId, setMarcaId]       = useState<number | null>(null);
  const [cargando, setCargando]     = useState(false);
  const [modoNuevo, setModoNuevo]   = useState(false);
  const [editando, setEditando]     = useState<ModeloActivo | null>(null);
  const [form, setForm]             = useState({ nombre: '', marcaId: 0 });
  const [guardando, setGuardando]   = useState(false);
  const [error, setError]           = useState<string | null>(null);

  useEffect(() => {
    clienteHttp.get<Marca[]>('/catalogos/marcas?soloActivos=false').then(r => setMarcas(r.data));
  }, []);

  const cargarModelos = async (mId: number | null) => {
    setCargando(true);
    try {
      const url = mId
        ? `/catalogos/modelos?marcaId=${mId}&soloActivos=false`
        : '/catalogos/modelos?soloActivos=false';
      const r = await clienteHttp.get<ModeloActivo[]>(url);
      setModelos(r.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargarModelos(marcaId); }, [marcaId]);

  const abrirNuevo = () => {
    setModoNuevo(true); setEditando(null);
    setForm({ nombre: '', marcaId: marcaId ?? (marcas[0]?.id ?? 0) });
    setError(null);
  };

  const abrirEditar = (m: ModeloActivo) => {
    setModoNuevo(false); setEditando(m);
    setForm({ nombre: m.nombre, marcaId: m.marcaId });
    setError(null);
  };

  const cancelar = () => { setModoNuevo(false); setEditando(null); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.marcaId) { setError('Selecciona una marca.'); return; }
    setGuardando(true); setError(null);
    try {
      if (modoNuevo) {
        await clienteHttp.post('/catalogos/modelos', { ...form, activo: true });
      } else if (editando) {
        await clienteHttp.put(`/catalogos/modelos/${editando.id}`, { ...form, activo: editando.activo });
      }
      cancelar();
      await cargarModelos(marcaId);
    } catch {
      setError('No se pudo guardar. Verifica que el nombre no esté duplicado para esa marca.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="row g-4">
      <div className={editando || modoNuevo ? 'col-8' : 'col-12'}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <label className="form-label mb-0 fw-semibold small">Filtrar por marca:</label>
            <select className="form-select form-select-sm" style={{ width: '200px' }}
              value={marcaId ?? ''}
              onChange={e => setMarcaId(e.target.value ? parseInt(e.target.value) : null)}>
              <option value="">Todas las marcas</option>
              {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </div>
          <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg"></i> Nuevo
          </button>
        </div>
        {cargando ? <Cargando /> : (
          <div className="card border-0 shadow-sm">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr><th>Modelo</th><th>Marca</th><th>Estado</th><th style={{ width: '80px' }}></th></tr>
              </thead>
              <tbody>
                {modelos.length === 0 ? (
                  <tr><td colSpan={4} className="text-center text-muted py-4">Sin modelos.</td></tr>
                ) : modelos.map(m => (
                  <tr key={m.id} className={editando?.id === m.id ? 'table-primary' : ''}>
                    <td className="fw-semibold">{m.nombre}</td>
                    <td className="text-muted">{marcas.find(ma => ma.id === m.marcaId)?.nombre ?? '—'}</td>
                    <td><span className={`badge ${m.activo ? 'bg-success' : 'bg-secondary'}`}>{m.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary" onClick={() => abrirEditar(m)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(editando || modoNuevo) && (
        <div className="col-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom">
              <h6 className="mb-0 fw-semibold">{modoNuevo ? 'Nuevo modelo' : `Editar — ${editando?.nombre}`}</h6>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              <div className="mb-3">
                <label className="form-label fw-semibold small">Marca *</label>
                <select className="form-select form-select-sm"
                  value={form.marcaId}
                  onChange={e => setForm(p => ({ ...p, marcaId: parseInt(e.target.value) }))}>
                  <option value={0}>Selecciona una marca</option>
                  {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Nombre del modelo *</label>
                <input className="form-control form-control-sm" value={form.nombre}
                  onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} />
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
