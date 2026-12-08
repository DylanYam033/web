export const ESTADOS = ['pendiente', 'en_proceso', 'finalizada'] as const;
export type EstadoSolicitud = (typeof ESTADOS)[number];

export const TIPOS_SERVICIO = ['plomeria', 'electricidad', 'cerrajeria', 'otro'] as const;
export type TipoServicio = (typeof TIPOS_SERVICIO)[number];

export type Rol = 'residente' | 'administrador';

export interface Perfil {
  id: string;
  nombre: string;
  apartamento: string | null;
  rol: Rol;
}

export interface Solicitud {
  id: string;
  residenteId: string;
  residenteNombre: string;
  apartamento: string;
  tipoServicio: TipoServicio;
  descripcion: string;
  estado: EstadoSolicitud;
  fechaCreacion: string;
  fechaActualizacion: string;
  totalAdjuntos: number;
}

export interface Adjunto {
  id: string;
  url: string; // URL firmada temporal
  mimeType: string;
  createdAt: string;
}

export interface SolicitudDetalle extends Solicitud {
  adjuntos: Adjunto[];
}

export type ResumenEstados = { total: number } & Record<EstadoSolicitud, number>;

export const ESTADO_LABEL: Record<EstadoSolicitud, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  finalizada: 'Finalizada',
};

export const TIPO_SERVICIO_LABEL: Record<TipoServicio, string> = {
  plomeria: 'Plomería',
  electricidad: 'Electricidad',
  cerrajeria: 'Cerrajería',
  otro: 'Otro',
};

export const isEstado = (v: string | null): v is EstadoSolicitud =>
  v !== null && (ESTADOS as readonly string[]).includes(v);
