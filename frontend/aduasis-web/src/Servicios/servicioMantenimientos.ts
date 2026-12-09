import clienteHttp from './clienteHttp';
import type { Mantenimiento, SolicitudCrearMantenimiento, SolicitudDetalleMantenimiento } from '../Tipos/mantenimientos';

export const obtenerMantenimientos = async (anio?: number, trimestre?: number): Promise<Mantenimiento[]> => {
  const params = new URLSearchParams();
  if (anio) params.append('anio', String(anio));
  if (trimestre) params.append('trimestre', String(trimestre));
  const r = await clienteHttp.get<Mantenimiento[]>(`/mantenimientos?${params.toString()}`);
  return r.data;
};

export const obtenerMantenimiento = async (id: number): Promise<Mantenimiento> => {
  const r = await clienteHttp.get<Mantenimiento>(`/mantenimientos/${id}`);
  return r.data;
};

export const crearMantenimiento = async (solicitud: SolicitudCrearMantenimiento): Promise<Mantenimiento> => {
  const r = await clienteHttp.post<Mantenimiento>('/mantenimientos', solicitud);
  return r.data;
};

export const actualizarMantenimiento = async (id: number, solicitud: Partial<SolicitudCrearMantenimiento>): Promise<Mantenimiento> => {
  const r = await clienteHttp.put<Mantenimiento>(`/mantenimientos/${id}`, solicitud);
  return r.data;
};

export const eliminarMantenimiento = async (id: number): Promise<void> => {
  await clienteHttp.delete(`/mantenimientos/${id}`);
};

export const agregarDetalle = async (mantenimientoId: number, detalle: SolicitudDetalleMantenimiento): Promise<void> => {
  await clienteHttp.post(`/mantenimientos/${mantenimientoId}/detalles`, detalle);
};

export const actualizarDetalle = async (mantenimientoId: number, detalleId: number, detalle: SolicitudDetalleMantenimiento): Promise<void> => {
  await clienteHttp.put(`/mantenimientos/${mantenimientoId}/detalles/${detalleId}`, detalle);
};

export const eliminarDetalle = async (mantenimientoId: number, detalleId: number): Promise<void> => {
  await clienteHttp.delete(`/mantenimientos/${mantenimientoId}/detalles/${detalleId}`);
};
