import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { usarCatalogos } from '../../Hooks/usarCatalogos';
import Cargando from '../../Componentes/comunes/Cargando';
import MensajeError from '../../Componentes/comunes/MensajeError';
import servicioActivos from '../../Servicios/servicioActivos';
import type { Activo, SolicitudCrearActivo } from '../../Tipos/activos';

interface PropsFormularioActivo {
  activoExistente?: Activo; // Si se pasa, estamos editando; si no, creando
}

/**
 * Formulario reutilizable para crear y editar activos tecnológicos.
 * Los selectores se cargan dinámicamente desde los catálogos del backend.
 * Los modelos se filtran automáticamente según la marca seleccionada.
 */
export default function FormularioActivo({ activoExistente }: PropsFormularioActivo) {
  const navegar = useNavigate();
  const esEdicion = !!activoExistente;

  // Estado del formulario
  const [codigoActivo, setCodigoActivo] = useState(activoExistente?.codigoActivo ?? '');
  const [codigoQr, setCodigoQr] = useState(activoExistente?.codigoQr ?? '');
  const [nombreDescriptivo, setNombreDescriptivo] = useState(activoExistente?.nombreDescriptivo ?? '');
  const [especificaciones, setEspecificaciones] = useState(activoExistente?.especificaciones ?? '');
  const [color, setColor] = useState(activoExistente?.color ?? '');
  const [tipoActivoId, setTipoActivoId] = useState<number>(activoExistente?.tipoActivoId ?? 0);
  const [marcaId, setMarcaId] = useState<number>(activoExistente?.marcaId ?? 0);
  const [modeloActivoId, setModeloActivoId] = useState<number | undefined>(activoExistente?.modeloActivoId);
  const [estadoActivoId, setEstadoActivoId] = useState<number>(activoExistente?.estadoActivoId ?? 0);
  const [areaId, setAreaId] = useState<number | undefined>(activoExistente?.areaId);
  const [espacioId, setEspacioId] = useState<number | undefined>(activoExistente?.espacioId);
  const [usuarioAsignadoId, setUsuarioAsignadoId] = useState<number | undefined>(activoExistente?.usuarioAsignadoId);
  const [direccionIp, setDireccionIp] = useState(activoExistente?.direccionIp ?? '');
  const [fechaAdquisicion, setFechaAdquisicion] = useState(
    activoExistente?.fechaAdquisicion?.substring(0, 10) ?? ''
  );
  const [observaciones, setObservaciones] = useState(activoExistente?.observaciones ?? '');

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  // Cuando cambia la marca, limpiar el modelo seleccionado
  const manejarCambioMarca = (id: number) => {
    setMarcaId(id);
    setModeloActivoId(undefined);
  };

  const { tiposActivo, marcas, modelos, estados, areas, espacios, usuarios, cargando } =
    usarCatalogos(marcaId || undefined);

  const manejarEnvio = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Validaciones básicas
    if (!tipoActivoId || !marcaId || !estadoActivoId) {
      setError('Tipo, marca y estado son obligatorios.');
      return;
    }

    setGuardando(true);

    const solicitud: SolicitudCrearActivo = {
      codigoActivo: codigoActivo.trim(),
      codigoQr: codigoQr.trim() || undefined,
      nombreDescriptivo: nombreDescriptivo.trim(),
      especificaciones: especificaciones.trim() || undefined,
      color: color.trim() || undefined,
      tipoActivoId,
      marcaId,
      modeloActivoId: modeloActivoId || undefined,
      estadoActivoId,
      areaId: areaId || undefined,
      espacioId: espacioId || undefined,
      usuarioAsignadoId: usuarioAsignadoId || undefined,
      direccionIp: direccionIp.trim() || undefined,
      fechaAdquisicion: fechaAdquisicion || undefined,
      observaciones: observaciones.trim() || undefined,
    };

    try {
      if (esEdicion && activoExistente) {
        await servicioActivos.actualizar(activoExistente.id, solicitud);
        navegar(`/activos/${activoExistente.id}`);
      } else {
        const creado = await servicioActivos.crear(solicitud);
        navegar(`/activos/${creado.id}`);
      }
    } catch (err: unknown) {
      const mensaje =
        (err as { response?: { data?: { mensaje?: string } } })?.response?.data?.mensaje;
      setError(mensaje ?? 'Ocurrió un error al guardar el activo.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  return (
    <form onSubmit={manejarEnvio}>
      {error && <MensajeError mensaje={error} />}

      {/* ── Identificación ─────────────────────────────── */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-header bg-white border-bottom">
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-tag me-2 text-primary"></i>Identificación
          </h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">
                Código de activo <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="100202130"
                value={codigoActivo}
                onChange={(e) => setCodigoActivo(e.target.value)}
                required
                disabled={esEdicion} // El código no se puede cambiar al editar
              />
              {esEdicion && (
                <div className="form-text">El código de activo no puede modificarse.</div>
              )}
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Código QR</label>
              <input
                type="text"
                className="form-control"
                placeholder="1103151400153"
                value={codigoQr}
                onChange={(e) => setCodigoQr(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Color</label>
              <input
                type="text"
                className="form-control"
                placeholder="Negro"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">
                Nombre descriptivo <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Computadora Diana López"
                value={nombreDescriptivo}
                onChange={(e) => setNombreDescriptivo(e.target.value)}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Especificaciones técnicas</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="CPU MARCA DELL, MOD OPTIPLEX 7070, INTEL CORE I7, 8 GB RAM, 1 TERA DD, COLOR NEGRO..."
                value={especificaciones}
                onChange={(e) => setEspecificaciones(e.target.value)}
              />
              <div className="form-text">
                Descripción técnica tal como aparece en la etiqueta del equipo.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Clasificación ───────────────────────────────── */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-header bg-white border-bottom">
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-grid me-2 text-primary"></i>Clasificación
          </h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">
                Tipo de activo <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                value={tipoActivoId}
                onChange={(e) => setTipoActivoId(Number(e.target.value))}
                required
              >
                <option value={0}>Seleccionar tipo...</option>
                {tiposActivo.map((t) => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">
                Marca <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                value={marcaId}
                onChange={(e) => manejarCambioMarca(Number(e.target.value))}
                required
              >
                <option value={0}>Seleccionar marca...</option>
                {marcas.map((m) => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Modelo</label>
              <select
                className="form-select"
                value={modeloActivoId ?? 0}
                onChange={(e) => setModeloActivoId(Number(e.target.value) || undefined)}
                disabled={!marcaId}
              >
                <option value={0}>
                  {marcaId ? 'Seleccionar modelo...' : 'Primero selecciona una marca'}
                </option>
                {modelos.map((m) => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">
                Estado <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                value={estadoActivoId}
                onChange={(e) => setEstadoActivoId(Number(e.target.value))}
                required
              >
                <option value={0}>Seleccionar estado...</option>
                {estados.map((e) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Ubicación ───────────────────────────────────── */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-header bg-white border-bottom">
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-geo-alt me-2 text-primary"></i>Ubicación
          </h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Área</label>
              <select
                className="form-select"
                value={areaId ?? 0}
                onChange={(e) => setAreaId(Number(e.target.value) || undefined)}
              >
                <option value={0}>Sin área</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Espacio físico</label>
              <select
                className="form-select"
                value={espacioId ?? 0}
                onChange={(e) => setEspacioId(Number(e.target.value) || undefined)}
              >
                <option value={0}>Sin espacio</option>
                {espacios.map((e) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Dirección IP</label>
              <input
                type="text"
                className="form-control"
                placeholder="192.168.1.34"
                value={direccionIp}
                onChange={(e) => setDireccionIp(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Responsable / Usuario asignado</label>
              <select
                className="form-select"
                value={usuarioAsignadoId ?? 0}
                onChange={(e) => setUsuarioAsignadoId(Number(e.target.value) || undefined)}
              >
                <option value={0}>Sin asignar</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                ))}
              </select>
              <div className="form-text">Este nombre aparece como responsable en las planillas de mantenimiento.</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Información adicional ────────────────────────── */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-bottom">
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-info-circle me-2 text-primary"></i>Información adicional
          </h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Fecha de adquisición</label>
              <input
                type="date"
                className="form-control"
                value={fechaAdquisicion}
                onChange={(e) => setFechaAdquisicion(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Observaciones</label>
              <textarea
                className="form-control"
                rows={2}
                placeholder="Información adicional relevante..."
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Botones ─────────────────────────────────────── */}
      <div className="d-flex gap-2 justify-content-end">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => navegar(-1)}
          disabled={guardando}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ backgroundColor: '#1a3a5c', borderColor: '#1a3a5c' }}
          disabled={guardando}
        >
          {guardando ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Guardando...
            </>
          ) : (
            <>
              <i className={`bi ${esEdicion ? 'bi-check-lg' : 'bi-plus-lg'} me-1`}></i>
              {esEdicion ? 'Guardar cambios' : 'Registrar activo'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
