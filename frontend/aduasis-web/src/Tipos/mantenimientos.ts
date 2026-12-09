export interface Mantenimiento {
  id: number;
  numeroCorrelativo: number;
  trimestre: number;
  anio: number;
  fechaInicio: string;
  fechaFin?: string;
  lugar: string;
  areaOrganizacional: string;
  observaciones?: string;
  registradoPor: string;
  totalActivos: number;
  creadoEn: string;
  detalles: MantenimientoDetalle[];
}

export interface MantenimientoDetalle {
  id: number;
  numeroFila: number;
  fecha: string;
  activoId: number;
  codigoActivo: string;
  nombreDescriptivo: string;
  tipoActivo: string;
  responsableActivo?: string;
  trabajoLg: boolean;
  trabajoCp: boolean;
  trabajoMc: boolean;
  trabajoAs: boolean;
  trabajoDs: boolean;
  trabajoEd: boolean;
  trabajoObservacion?: string;
  estadoEquipo: string;
  precintoTipo?: string;
  precintoJustificacion?: string;
  precintoNumero?: string;
}

export interface SolicitudCrearMantenimiento {
  trimestre: number;
  anio: number;
  fechaInicio: string;
  fechaFin?: string;
  lugar: string;
  areaOrganizacional: string;
  observaciones?: string;
  detalles: SolicitudDetalleMantenimiento[];
}

export interface SolicitudDetalleMantenimiento {
  activoId: number;
  fecha: string;
  trabajoLg: boolean;
  trabajoCp: boolean;
  trabajoMc: boolean;
  trabajoAs: boolean;
  trabajoDs: boolean;
  trabajoEd: boolean;
  trabajoObservacion?: string;
  estadoEquipo: string;
  precintoTipo?: string;
  precintoJustificacion?: string;
  precintoNumero?: string;
}
