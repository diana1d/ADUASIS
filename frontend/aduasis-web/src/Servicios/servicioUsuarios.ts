import clienteHttp from './clienteHttp';
import type { Usuario, SolicitudCrearUsuario, SolicitudActualizarUsuario } from '../Tipos/permisos';

export const listarUsuarios = async (): Promise<Usuario[]> => {
  const respuesta = await clienteHttp.get<Usuario[]>('/usuarios');
  return respuesta.data;
};

export const obtenerUsuario = async (id: number): Promise<Usuario> => {
  const respuesta = await clienteHttp.get<Usuario>(`/usuarios/${id}`);
  return respuesta.data;
};

export const crearUsuario = async (datos: SolicitudCrearUsuario): Promise<Usuario> => {
  const respuesta = await clienteHttp.post<Usuario>('/usuarios', datos);
  return respuesta.data;
};

export const actualizarUsuario = async (id: number, datos: SolicitudActualizarUsuario): Promise<Usuario> => {
  const respuesta = await clienteHttp.put<Usuario>(`/usuarios/${id}`, datos);
  return respuesta.data;
};

export const eliminarUsuario = async (id: number): Promise<void> => {
  await clienteHttp.delete(`/usuarios/${id}`);
};

export const cambiarContrasena = async (
  id: number,
  contrasenaActual: string,
  contrasenaNueva: string
): Promise<void> => {
  await clienteHttp.patch(`/usuarios/${id}/contrasena`, { contrasenaActual, contrasenaNueva });
};
