import { supabase } from './supabase';
import type { EstadoSolicitud, ResumenEstados, Solicitud, SolicitudDetalle } from '../types/solicitud';

// Sin "/" final para no generar URLs como https://api.app//api/solicitudes
const BASE = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(session && { Authorization: `Bearer ${session.access_token}` }),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con el servidor');
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Sesión vencida o inválida: se cierra y el guard redirige al login
    if (res.status === 401) await supabase.auth.signOut();
    throw new ApiError(res.status, json?.error?.code ?? 'UNKNOWN', json?.error?.message ?? 'Error inesperado');
  }
  return json.data as T;
}

export const solicitudesApi = {
  listar: (estado: EstadoSolicitud | null) =>
    api<Solicitud[]>(`/api/solicitudes${estado ? `?estado=${estado}` : ''}`),

  resumen: () => api<ResumenEstados>('/api/solicitudes/resumen'),

  obtener: (id: string) => api<SolicitudDetalle>(`/api/solicitudes/${id}`),

  cambiarEstado: (id: string, estado: EstadoSolicitud) =>
    api<Solicitud>(`/api/solicitudes/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),
};
