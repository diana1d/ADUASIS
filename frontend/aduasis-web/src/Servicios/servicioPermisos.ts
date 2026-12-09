import clienteHttp from './clienteHttp';
import type { RespuestaPermisos } from '../Tipos/permisos';

export const obtenerMisPermisos = async (): Promise<RespuestaPermisos> => {
  const respuesta = await clienteHttp.get<RespuestaPermisos>('/permisos/mis-permisos');
  return respuesta.data;
};
