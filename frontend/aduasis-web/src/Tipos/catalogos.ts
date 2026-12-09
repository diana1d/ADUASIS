export interface TipoActivo {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface Marca {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface ModeloActivo {
  id: number;
  marcaId: number;
  nombre: string;
  activo: boolean;
}

export interface EstadoActivo {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface Edificio {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface Piso {
  id: number;
  edificioId: number;
  nombre: string;
  orden: number;
  activo: boolean;
}

export interface Area {
  id: number;
  pisoId: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}

export interface Espacio {
  id: number;
  pisoId: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
}
