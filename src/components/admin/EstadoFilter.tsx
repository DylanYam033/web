import type { EstadoSolicitud } from '../../types/solicitud';

const OPCIONES: { value: EstadoSolicitud | null; label: string }[] = [
  { value: null, label: 'Todas' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'finalizada', label: 'Finalizadas' },
];

interface Props {
  value: EstadoSolicitud | null;
  onChange(value: EstadoSolicitud | null): void;
}

export function EstadoFilter({ value, onChange }: Props) {
  return (
    <div className="tabs" role="tablist" aria-label="Filtrar por estado">
      {OPCIONES.map((o) => (
        <button
          key={o.label}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className={`tab ${value === o.value ? 'tab-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
