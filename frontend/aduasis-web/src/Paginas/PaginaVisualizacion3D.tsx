/**
 * Visualización 3D del prototipo (demo).
 * Carga el modelo GLB exportado de Blender, permite navegar la escena,
 * filtrar por piso (PB / Piso 1), ver los equipos pintados de negro
 * y consultar las características registradas de los activos.
 * Esta versión NO depende de cambios en la base de datos.
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import servicioActivos from '../Servicios/servicioActivos';
import type { Activo } from '../Tipos/activos';
import Cargando from '../Componentes/comunes/Cargando';
import MensajeError from '../Componentes/comunes/MensajeError';

type FiltroPiso = 'ambos' | 'pb' | 'p1';

interface InfoPuesto {
  nombre: string;
  numero: number | null;
  activos: Activo[];
}

// Three.js reemplaza espacios con _ al cargar GLB: "PA - puesto 34 - CPU" → "PA_-_puesto_34_-_CPU"
function extraerNumeroPuesto(nombre: string): number | null {
  const m = nombre.match(/puesto_?0*(\d+)/i);
  return m ? Number(m[1]) : null;
}

function pisoDeObjeto(nombre: string): 'pb' | 'p1' | null {
  if (/^PB_/i.test(nombre)) return 'pb';
  if (/^PA_/i.test(nombre)) return 'p1';
  if (/planta_alta.*losa/i.test(nombre)) return 'p1';
  if (/rotulo.*planta_alta/i.test(nombre)) return 'p1';
  if (/rotulo.*planta_baja/i.test(nombre)) return 'pb';
  return null;
}

function esEquipo(nombre: string): boolean {
  const n = nombre.toLowerCase();
  return n.includes('cpu') || n.includes('monitor') || n.includes('pantalla') ||
    n.includes('teclado') || n.includes('impresora') || n.includes('telefono') ||
    n.includes('switch') || n.includes('ups');
}

const COLOR_OPERATIVO = '#198754';
const COLOR_OTRO = '#6c757d';

function colorPorEstado(estado?: string): string {
  if (!estado) return COLOR_OTRO;
  const e = estado.toLowerCase();
  if (e.includes('operativo') || e.includes('bueno')) return COLOR_OPERATIVO;
  if (e.includes('mantenimiento') || e.includes('regular')) return '#ffc107';
  if (e.includes('baja') || e.includes('malo')) return '#dc3545';
  return COLOR_OTRO;
}

const OPCIONES_PISO: { valor: FiltroPiso; etiqueta: string }[] = [
  { valor: 'ambos', etiqueta: 'Ambos pisos' },
  { valor: 'pb', etiqueta: 'Planta Baja' },
  { valor: 'p1', etiqueta: 'Piso 1' },
];

// ---------------------------------------------------------------------------
// Datos ficticios para la demo — solo visualización, sin impacto en la BD
// ---------------------------------------------------------------------------
interface FichaTecnicaDemo {
  puesto: number;
  codigo: string;
  tipo: string;
  marca: string;
  modelo: string;
  ip: string;
  ram: string;
  disco: string;
  procesador: string;
  so: string;
  estado: 'Operativo' | 'En mantenimiento' | 'Con fallas';
  historial: { fecha: string; evento: string; descripcion: string }[];
}

const FICHAS_DEMO: FichaTecnicaDemo[] = [
  {
    puesto: 1, codigo: 'CPU-001', tipo: 'Computadora de escritorio',
    marca: 'Dell', modelo: 'OptiPlex 7090', ip: '192.168.1.101',
    ram: '16 GB DDR4', disco: 'SSD 512 GB NVMe', procesador: 'Intel Core i7-11700',
    so: 'Windows 11 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-03-10', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza interna, actualización de drivers y antivirus.' },
      { fecha: '2025-01-15', evento: 'Cambio de disco', descripcion: 'Se reemplazó HDD por SSD 512 GB para mejorar rendimiento.' },
      { fecha: '2024-11-02', evento: 'Falla de red', descripcion: 'Tarjeta de red presentó intermitencia. Se reemplazó adaptador USB-Ethernet.' },
    ],
  },
  {
    puesto: 2, codigo: 'CPU-002', tipo: 'Computadora de escritorio',
    marca: 'HP', modelo: 'ProDesk 400 G7', ip: '192.168.1.102',
    ram: '8 GB DDR4', disco: 'HDD 1 TB', procesador: 'Intel Core i5-10500',
    so: 'Windows 10 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-02-20', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza interna y actualización de sistema operativo.' },
      { fecha: '2024-09-05', evento: 'Reinstalación de SO', descripcion: 'Se reinstalό Windows 10 por infección de malware.' },
    ],
  },
  {
    puesto: 3, codigo: 'CPU-003', tipo: 'Computadora de escritorio',
    marca: 'Lenovo', modelo: 'ThinkCentre M720', ip: '192.168.1.103',
    ram: '16 GB DDR4', disco: 'SSD 256 GB', procesador: 'Intel Core i5-9400',
    so: 'Windows 10 Pro', estado: 'En mantenimiento',
    historial: [
      { fecha: '2025-05-12', evento: 'Falla de fuente', descripcion: 'Fuente de poder dañada. Equipo enviado a taller para reemplazo.' },
      { fecha: '2025-01-08', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza y verificación de componentes.' },
    ],
  },
  {
    puesto: 4, codigo: 'CPU-004', tipo: 'Computadora de escritorio',
    marca: 'Dell', modelo: 'OptiPlex 5090', ip: '192.168.1.104',
    ram: '8 GB DDR4', disco: 'SSD 512 GB', procesador: 'Intel Core i5-11500',
    so: 'Windows 11 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-04-01', evento: 'Mantenimiento preventivo', descripcion: 'Actualización de BIOS y limpieza general.' },
    ],
  },
  {
    puesto: 5, codigo: 'CPU-005', tipo: 'Computadora de escritorio',
    marca: 'HP', modelo: 'EliteDesk 800 G6', ip: '192.168.1.105',
    ram: '32 GB DDR4', disco: 'SSD 1 TB NVMe', procesador: 'Intel Core i7-10700',
    so: 'Windows 11 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-03-25', evento: 'Ampliación de RAM', descripcion: 'Se amplió RAM de 16 GB a 32 GB para carga de trabajo pesada.' },
      { fecha: '2024-12-10', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza interna y revisión de temperatura.' },
    ],
  },
  {
    puesto: 6, codigo: 'CPU-006', tipo: 'Computadora de escritorio',
    marca: 'Lenovo', modelo: 'ThinkCentre M80s', ip: '192.168.1.106',
    ram: '8 GB DDR4', disco: 'HDD 500 GB', procesador: 'Intel Core i3-10100',
    so: 'Windows 10 Pro', estado: 'Con fallas',
    historial: [
      { fecha: '2025-05-20', evento: 'Pantalla azul recurrente', descripcion: 'BSOD al iniciar. Diagnóstico en proceso. Posible falla de RAM.' },
      { fecha: '2025-02-14', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza y actualización de drivers.' },
      { fecha: '2024-10-30', evento: 'Reinstalación de SO', descripcion: 'Reinstalación por corrupción del sistema de archivos.' },
    ],
  },
  {
    puesto: 7, codigo: 'CPU-007', tipo: 'Computadora de escritorio',
    marca: 'Dell', modelo: 'Vostro 3681', ip: '192.168.1.107',
    ram: '8 GB DDR4', disco: 'SSD 256 GB', procesador: 'Intel Core i5-10400',
    so: 'Windows 10 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-01-20', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza interna y cambio de pasta térmica.' },
    ],
  },
  {
    puesto: 8, codigo: 'CPU-008', tipo: 'Computadora de escritorio',
    marca: 'HP', modelo: 'ProDesk 600 G6', ip: '192.168.1.108',
    ram: '16 GB DDR4', disco: 'SSD 512 GB', procesador: 'Intel Core i7-10700',
    so: 'Windows 11 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-04-15', evento: 'Mantenimiento preventivo', descripcion: 'Actualización de sistema y limpieza.' },
      { fecha: '2024-11-18', evento: 'Reemplazo de teclado', descripcion: 'Teclado con teclas dañadas. Se reemplazó por unidad nueva.' },
    ],
  },
];

const ESTADO_BADGE: Record<string, string> = {
  'Operativo': 'success',
  'En mantenimiento': 'warning',
  'Con fallas': 'danger',
};

function fichaDeObjeto(nombreObjeto: string): FichaTecnicaDemo | null {
  if (!nombreObjeto.toLowerCase().includes('cpu')) return null;
  const m = nombreObjeto.match(/puesto_?0*(\d+)/i);
  if (!m) return null;
  const num = Number(m[1]);
  return FICHAS_DEMO.find((f) => f.puesto === num) ?? {
    // Ficha genérica para puestos sin datos específicos
    puesto: num,
    codigo: `CPU-${String(num).padStart(3, '0')}`,
    tipo: 'Computadora de escritorio',
    marca: 'Dell', modelo: 'OptiPlex 3090',
    ip: `192.168.1.${100 + num}`,
    ram: '8 GB DDR4', disco: 'HDD 500 GB',
    procesador: 'Intel Core i5-10400',
    so: 'Windows 10 Pro', estado: 'Operativo',
    historial: [
      { fecha: '2025-01-10', evento: 'Mantenimiento preventivo', descripcion: 'Limpieza interna y verificación general.' },
    ],
  };
}
// ---------------------------------------------------------------------------

export default function PaginaVisualizacion3D() {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [cargandoModelo, setCargandoModelo] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reintentar, setReintentar] = useState(0);
  const [activos, setActivos] = useState<Activo[]>([]);
  const [filtroPiso, setFiltroPiso] = useState<FiltroPiso>('ambos');
  const [seleccion, setSeleccion] = useState<InfoPuesto | null>(null);
  const [fichaDemo, setFichaDemo] = useState<FichaTecnicaDemo | null>(null);

  // Ref que el closure de Three.js puede leer en cualquier momento sin
  // depender del ciclo de render de React
  const filtroPisoRef = useRef<FiltroPiso>('ambos');

  // Función de filtrado expuesta al exterior del useEffect mediante ref
  const aplicarFiltroRef = useRef<((f: FiltroPiso) => void) | null>(null);

  useEffect(() => {
    servicioActivos.obtenerTodos().then(setActivos).catch(() => setActivos([]));
  }, []);

  const cambiarFiltroPiso = useCallback((filtro: FiltroPiso) => {
    filtroPisoRef.current = filtro;
    setFiltroPiso(filtro);
    if (aplicarFiltroRef.current) {
      aplicarFiltroRef.current(filtro);
    }
  }, []);

  // Escena Three.js — solo se recrea si reintentar cambia (activos se lee por ref aparte)
  const activosRef = useRef<Activo[]>([]);
  activosRef.current = activos;

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    // Mapa de objetos por piso — ya no necesario, el filtro recorre la escena directamente

    // Función de filtrado que opera directamente sobre la escena
    const aplicarFiltro = (filtro: FiltroPiso) => {
      let contPb = 0, contP1 = 0;
      escena.traverse((objeto) => {
        const piso = pisoDeObjeto(objeto.name);
        if (piso === 'pb') { objeto.visible = filtro === 'ambos' || filtro === 'pb'; contPb++; }
        else if (piso === 'p1') { objeto.visible = filtro === 'ambos' || filtro === 'p1'; contP1++; }
      });
      void contPb; void contP1;
    };

    // Registrar la función para que cambiarFiltroPiso la pueda llamar
    aplicarFiltroRef.current = aplicarFiltro;

    let seleccionado: THREE.Object3D | null = null;
    let materialOriginal: THREE.Material | null = null;

    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0xdfe6ec);

    const camara = new THREE.PerspectiveCamera(50, contenedor.clientWidth / contenedor.clientHeight, 0.1, 2000);
    camara.position.set(30, 25, 30);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    contenedor.appendChild(renderer.domElement);

    const controles = new OrbitControls(camara, renderer.domElement);
    controles.enableDamping = true;
    controles.dampingFactor = 0.08;

    escena.add(new THREE.AmbientLight(0xffffff, 0.7));
    const luzDir = new THREE.DirectionalLight(0xffffff, 1.2);
    luzDir.position.set(50, 80, 40);
    escena.add(luzDir);
    const luzSec = new THREE.DirectionalLight(0xffffff, 0.4);
    luzSec.position.set(-40, 30, -30);
    escena.add(luzSec);
    escena.add(new THREE.GridHelper(200, 40, 0x9aa5b1, 0xc4cdd6));

    const cargador = new GLTFLoader();
    cargador.load(
      '/modelos/aduasis.glb',
      (gltf) => {
        escena.add(gltf.scene);

        // LOG: nombres reales que Three.js ve en la escena
        const nombresReales: string[] = [];
        gltf.scene.traverse((o) => { if (nombresReales.length < 20) nombresReales.push(JSON.stringify(o.name)); });
        console.log('[3D] Nombres reales Three.js:', nombresReales.join(' | '));

        // Pintar equipos de negro
        gltf.scene.traverse((objeto) => {
          const malla = objeto as THREE.Mesh;
          if (malla.isMesh && esEquipo(objeto.name)) {
            const mat = malla.material as THREE.MeshStandardMaterial;
            if (mat?.color) {
              mat.color = new THREE.Color(0x14161a);
              mat.roughness = 0.45;
              mat.metalness = 0.15;
            }
          }
        });

        // Ajustar cámara
        const caja = new THREE.Box3().setFromObject(gltf.scene);
        const centro = caja.getCenter(new THREE.Vector3());
        const tamano = caja.getSize(new THREE.Vector3());
        const d = Math.max(tamano.x, tamano.y, tamano.z);
        camara.position.set(centro.x + d, centro.y + d * 0.8, centro.z + d);
        controles.target.copy(centro);
        controles.update();

        // Registrar puestos agrupados por número
        const nums = new Set<string>();
        gltf.scene.traverse((o) => {
          const m = o.name.match(/puesto_?0*(\d+)/i);
          if (m) nums.add(`Puesto ${String(Number(m[1])).padStart(2, '0')}`);
        });

        // Aplicar el filtro que ya tenía el usuario seleccionado
        aplicarFiltro(filtroPisoRef.current);
        console.log('[3D] Modelo cargado y en escena');
        setCargandoModelo(false);
      },
      undefined,
      () => setError('No se pudo cargar el modelo 3D (aduasis.glb).'),
    );

    // Raycaster para selección
    const raycaster = new THREE.Raycaster();
    const puntero = new THREE.Vector2();
    let coordDown = { x: 0, y: 0 };

    const ancestroNombrado = (obj: THREE.Object3D): THREE.Object3D | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) { if (cur.name) return cur; cur = cur.parent; }
      return null;
    };

    const restaurar = () => {
      if (seleccionado && materialOriginal) (seleccionado as THREE.Mesh).material = materialOriginal;
      seleccionado = null; materialOriginal = null;
    };

    const onDown = (e: MouseEvent) => { coordDown = { x: e.clientX, y: e.clientY }; };

    const onClick = (e: MouseEvent) => {
      if (Math.abs(e.clientX - coordDown.x) > 4 || Math.abs(e.clientY - coordDown.y) > 4) return;
      const rect = renderer.domElement.getBoundingClientRect();
      puntero.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      puntero.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(puntero, camara);
      const hits = raycaster.intersectObjects(escena.children, true);
      if (!hits.length) { restaurar(); setSeleccion(null); setFichaDemo(null); return; }
      const ancestro = ancestroNombrado(hits[0].object);
      if (!ancestro) { restaurar(); setSeleccion(null); setFichaDemo(null); return; }

      restaurar();
      seleccionado = ancestro;
      if ((ancestro as THREE.Mesh).isMesh) {
        const malla = ancestro as THREE.Mesh;
        materialOriginal = malla.material as THREE.Material;
        const clon = (materialOriginal as THREE.MeshStandardMaterial).clone();
        clon.emissive = new THREE.Color(0x0d6efd);
        clon.emissiveIntensity = 0.45;
        malla.material = clon;
      }

      const numero = extraerNumeroPuesto(ancestro.name);
      let asociados: Activo[] = [];
      if (numero !== null) {
        const texto = `puesto ${numero}`;
        asociados = activosRef.current.filter((a) =>
          [a.espacio, a.area, a.nombreDescriptivo, a.observaciones, a.codigoActivo]
            .some((c) => c?.toLowerCase().includes(texto))
        );
        if (!asociados.length) {
          asociados = activosRef.current.filter((a) =>
            [a.espacio, a.area, a.nombreDescriptivo]
              .some((c) => c?.match(new RegExp(`\\b${numero}\\b`)))
          );
        }
      }
      setSeleccion({ nombre: ancestro.name, numero, activos: asociados });
      setFichaDemo(fichaDeObjeto(ancestro.name));
    };

    renderer.domElement.addEventListener('mousedown', onDown);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      camara.aspect = contenedor.clientWidth / contenedor.clientHeight;
      camara.updateProjectionMatrix();
      renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animar = () => { controles.update(); renderer.render(escena, camara); animId = requestAnimationFrame(animar); };
    animar();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('mousedown', onDown);
      renderer.domElement.removeEventListener('click', onClick);
      aplicarFiltroRef.current = null;
      renderer.dispose();
      controles.dispose();
      if (renderer.domElement.parentElement === contenedor) contenedor.removeChild(renderer.domElement);
    };
  }, [reintentar]); // <-- solo reintentar, NO activos. activos se lee vía activosRef

  return (
    <div className="container-fluid px-4 py-4">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h4 className="mb-1"><i className="bi bi-box me-2" />Visualización 3D</h4>
          <span className="text-muted small">Haz clic sobre un puesto para consultar sus activos</span>
        </div>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <div className="btn-group" role="group" aria-label="Filtro de piso">
            {OPCIONES_PISO.map((op) => (
              <button
                key={op.valor}
                type="button"
                className={`btn btn-sm ${filtroPiso === op.valor ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => cambiarFiltroPiso(op.valor)}
              >
                {op.etiqueta}
              </button>
            ))}
          </div>
          <span className="badge text-bg-info">Modo demo</span>
        </div>
      </div>

      {error && (
        <MensajeError mensaje={error} onReintentar={() => { setError(null); setCargandoModelo(true); setReintentar((n) => n + 1); }} />
      )}

      <div className="row g-3">
        <div className="col-lg-8">
          <div ref={contenedorRef} className="border rounded-3 bg-light" style={{ height: '72vh', position: 'relative' }}>
            {cargandoModelo && (
              <div className="d-flex align-items-center justify-content-center"
                style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'rgba(255,255,255,0.7)' }}>
                <Cargando />
              </div>
            )}
          </div>
          <div className="text-muted small mt-2">
            <i className="bi bi-mouse2 me-1" />
            Arrastra para rotar · rueda para acercar · clic derecho para desplazar · clic sobre un puesto para ver su información
          </div>
        </div>

        <div className="col-lg-4">
          {seleccion ? (
            <div className="card shadow-sm">
              <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <span>
                  <i className="bi bi-pc-display me-2" />
                  {seleccion.numero !== null ? `Puesto ${String(seleccion.numero).padStart(2, '0')}` : seleccion.nombre}
                </span>
                <button className="btn btn-sm btn-light" onClick={() => { setSeleccion(null); setFichaDemo(null); }} title="Cerrar">
                  <i className="bi bi-x-lg" />
                </button>
              </div>
              <div className="card-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>

                {fichaDemo ? (
                  /* Ficha técnica demo para CPUs */
                  <>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold fs-6">{fichaDemo.codigo}</span>
                      <span className={`badge text-bg-${ESTADO_BADGE[fichaDemo.estado] ?? 'secondary'}`}>
                        {fichaDemo.estado}
                      </span>
                    </div>
                    <div className="text-muted small mb-3">{fichaDemo.tipo} · {fichaDemo.marca} {fichaDemo.modelo}</div>

                    <table className="table table-sm table-striped small mb-3">
                      <tbody>
                        <tr><th style={{width:'45%'}}>Dirección IP</th><td><code>{fichaDemo.ip}</code></td></tr>
                        <tr><th>Procesador</th><td>{fichaDemo.procesador}</td></tr>
                        <tr><th>RAM</th><td>{fichaDemo.ram}</td></tr>
                        <tr><th>Almacenamiento</th><td>{fichaDemo.disco}</td></tr>
                        <tr><th>Sistema Operativo</th><td>{fichaDemo.so}</td></tr>
                      </tbody>
                    </table>

                    <div className="fw-semibold small mb-2">
                      <i className="bi bi-clock-history me-1 text-primary" />Historial de eventos
                    </div>
                    <ul className="list-group list-group-flush small">
                      {fichaDemo.historial.map((h, i) => (
                        <li key={i} className="list-group-item px-0 py-2">
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="fw-semibold">{h.evento}</span>
                            <span className="text-muted" style={{fontSize:'0.75rem'}}>{h.fecha}</span>
                          </div>
                          <div className="text-muted">{h.descripcion}</div>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 text-muted" style={{fontSize:'0.72rem'}}>
                      <i className="bi bi-info-circle me-1"/>Datos de demo — la vinculación formal activo ↔ objeto 3D se implementará en el Sprint oficial.
                    </div>
                  </>
                ) : seleccion.activos.length > 0 ? (
                  /* Activos reales desde la BD */
                  seleccion.activos.map((activo) => (
                    <div key={activo.id} className="border rounded p-2 mb-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <strong>{activo.codigoActivo}</strong>
                        <span className="badge" style={{ background: colorPorEstado(activo.estadoActivo) }}>
                          {activo.estadoActivo}
                        </span>
                      </div>
                      <div className="small text-muted mb-2">{activo.nombreDescriptivo}</div>
                      <table className="table table-sm table-striped small mb-1">
                        <tbody>
                          <tr><th style={{width:'45%'}}>Tipo</th><td>{activo.tipoActivo}</td></tr>
                          <tr><th>Marca</th><td>{activo.marca}</td></tr>
                          <tr><th>Modelo</th><td>{activo.modeloActivo ?? '—'}</td></tr>
                          <tr><th>Especificaciones</th><td>{activo.especificaciones ?? '—'}</td></tr>
                          <tr><th>IP</th><td>{activo.direccionIp ?? '—'}</td></tr>
                          <tr><th>Área</th><td>{activo.area ?? '—'}</td></tr>
                          <tr><th>Responsable</th><td>{activo.usuarioAsignado ?? '—'}</td></tr>
                        </tbody>
                      </table>
                      <Link to={`/activos/${activo.id}`} className="btn btn-sm btn-outline-primary mt-1">Ver detalle</Link>
                    </div>
                  ))
                ) : (
                  <div className="text-muted small">
                    <i className="bi bi-info-circle me-1" />
                    Haz clic sobre una <strong>CPU</strong> de cualquier puesto para ver su ficha técnica completa.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="card-header"><i className="bi bi-info-circle me-2" />Información</div>
              <div className="card-body">
                <div className="text-muted small">
                  <i className="bi bi-cursor me-1" />
                  Haz clic sobre la <strong>CPU</strong> de un puesto para ver su ficha técnica: IP, RAM, disco, procesador e historial de eventos.
                </div>
                <hr />
                <div className="small text-muted">
                  <i className="bi bi-database me-1" />{activos.length} activos registrados en el sistema
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
