import type { EstadoSolicitud, ResumenEstados } from '../../types/solicitud';

const OPCIONES: { value: EstadoSolicitud | null; label: string; tone: string }[] = [
  { value: null, label: 'Todas', tone: 'total' },
  { value: 'pendiente', label: 'Pendientes', tone: 'pendiente' },
  { value: 'en_proceso', label: 'En proceso', tone: 'en_proceso' },
  { value: 'finalizada', label: 'Finalizadas', tone: 'finalizada' },
];

interface Props {
  value: EstadoSolicitud | null;
  resumen: ResumenEstados | null;
  onChange(value: EstadoSolicitud | null): void;
}

// Tarjetas con el conteo por estado; al hacer clic filtran la tabla.
export function EstadoFilter({ value, resumen, onChange }: Props) {
  return (
    <div className="stat-cards" role="tablist" aria-label="Filtrar por estado">
      {OPCIONES.map((o) => {
        const activo = value === o.value;
        const count = resumen ? resumen[o.value ?? 'total'] : null;
        return (
          <button
            key={o.label}
            type="button"
            role="tab"
            aria-selected={activo}
            className={`stat-card stat-${o.tone} ${activo ? 'stat-card-active' : ''}`}
            onClick={() => onChange(o.value)}
          >
            <span className="stat-label">{o.label}</span>
            <span className="stat-count">{count ?? '–'}</span>
          </button>
        );
      })}
    </div>
  );
}
