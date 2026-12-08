import type { EstadoSolicitud } from '../../types/solicitud';

// Misma máquina de estados que el backend. Aquí solo decide qué botón mostrar;
// la validación real ocurre en la API y en la base de datos.
const TRANSICIONES: Record<EstadoSolicitud, readonly EstadoSolicitud[]> = {
  pendiente: ['en_proceso'],
  en_proceso: ['finalizada'],
  finalizada: [],
};

export function siguienteEstado(actual: EstadoSolicitud): EstadoSolicitud | null {
  return TRANSICIONES[actual][0] ?? null;
}
