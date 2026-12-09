export interface PermisoModulo {
  codigo: string;
  nombre: string;
  icono?: string;
  ruta?: string;
  orden: number;
  puedeVer: boolean;
  puedeCrear: boolean;
  puedeEditar: boolean;
  puedeEliminar: boolean;
}

export interface RespuestaPermisos {
  rol: string;
  modulos: PermisoModulo[];
}

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  correo: string;
  nombreUsuario: string;
  rol: string;
  rolId: number;
  activo: boolean;
  ultimoAcceso?: string;
  creadoEn: string;
}

export interface SolicitudCrearUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  contrasena: string;
  rolId: number;
}

export interface SolicitudActualizarUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  activo: boolean;
}
