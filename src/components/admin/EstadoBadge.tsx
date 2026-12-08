import { ESTADO_LABEL, type EstadoSolicitud } from '../../types/solicitud';

export function EstadoBadge({ estado }: { estado: EstadoSolicitud }) {
  return <span className={`badge badge-${estado}`}>{ESTADO_LABEL[estado]}</span>;
}
