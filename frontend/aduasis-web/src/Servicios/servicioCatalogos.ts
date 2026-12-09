import clienteHttp from './clienteHttp';
import type { TipoActivo, Marca, ModeloActivo, EstadoActivo, Edificio, Piso, Area, Espacio } from '../Tipos/catalogos';

const servicioCatalogos = {
  obtenerTiposActivo: async (): Promise<TipoActivo[]> => {
    const r = await clienteHttp.get<TipoActivo[]>('/catalogos/tipos-activo');
    return r.data;
  },

  obtenerMarcas: async (): Promise<Marca[]> => {
    const r = await clienteHttp.get<Marca[]>('/catalogos/marcas');
    return r.data;
  },

  obtenerModelos: async (marcaId?: number): Promise<ModeloActivo[]> => {
    const url = marcaId ? `/catalogos/modelos?marcaId=${marcaId}` : '/catalogos/modelos';
    const r = await clienteHttp.get<ModeloActivo[]>(url);
    return r.data;
  },

  obtenerEstadosActivo: async (): Promise<EstadoActivo[]> => {
    const r = await clienteHttp.get<EstadoActivo[]>('/catalogos/estados-activo');
    return r.data;
  },

  obtenerEdificios: async (): Promise<Edificio[]> => {
    const r = await clienteHttp.get<Edificio[]>('/ubicaciones/edificios');
    return r.data;
  },

  obtenerPisos: async (edificioId?: number): Promise<Piso[]> => {
    const url = edificioId ? `/ubicaciones/pisos?edificioId=${edificioId}` : '/ubicaciones/pisos';
    const r = await clienteHttp.get<Piso[]>(url);
    return r.data;
  },

  obtenerAreas: async (pisoId?: number): Promise<Area[]> => {
    const url = pisoId ? `/ubicaciones/areas?pisoId=${pisoId}` : '/ubicaciones/areas';
    const r = await clienteHttp.get<Area[]>(url);
    return r.data;
  },

  obtenerEspacios: async (pisoId?: number): Promise<Espacio[]> => {
    const url = pisoId ? `/ubicaciones/espacios?pisoId=${pisoId}` : '/ubicaciones/espacios';
    const r = await clienteHttp.get<Espacio[]>(url);
    return r.data;
  },
};

export default servicioCatalogos;
