import { create } from 'zustand';
import type { PermisoModulo, RespuestaPermisos } from '../Tipos/permisos';
import { obtenerMisPermisos } from '../Servicios/servicioPermisos';

/**
 * Store global de permisos del usuario autenticado.
 * Se carga una vez al iniciar sesión y determina qué módulos
 * y acciones se muestran en la interfaz.
 */

interface EstadoPermisos {
  rol: string;
  modulos: PermisoModulo[];
  cargado: boolean;
  cargarPermisos: () => Promise<void>;
  limpiarPermisos: () => void;
  tieneAcceso: (codigoModulo: string) => boolean;
  puedeCrear: (codigoModulo: string) => boolean;
  puedeEditar: (codigoModulo: string) => boolean;
  puedeEliminar: (codigoModulo: string) => boolean;
}

export const usarPermisos = create<EstadoPermisos>((set, get) => ({
  rol: '',
  modulos: [],
  cargado: false,

  cargarPermisos: async () => {
    try {
      const datos: RespuestaPermisos = await obtenerMisPermisos();
      set({ rol: datos.rol, modulos: datos.modulos, cargado: true });
    } catch {
      set({ rol: '', modulos: [], cargado: false });
    }
  },

  limpiarPermisos: () => {
    set({ rol: '', modulos: [], cargado: false });
  },

  tieneAcceso: (codigoModulo: string) => {
    return get().modulos.some(m => m.codigo === codigoModulo && m.puedeVer);
  },

  puedeCrear: (codigoModulo: string) => {
    return get().modulos.some(m => m.codigo === codigoModulo && m.puedeCrear);
  },

  puedeEditar: (codigoModulo: string) => {
    return get().modulos.some(m => m.codigo === codigoModulo && m.puedeEditar);
  },

  puedeEliminar: (codigoModulo: string) => {
    return get().modulos.some(m => m.codigo === codigoModulo && m.puedeEliminar);
  },
}));
