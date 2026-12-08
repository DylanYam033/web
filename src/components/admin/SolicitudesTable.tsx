import { TIPO_SERVICIO_LABEL, type Solicitud } from '../../types/solicitud';
import { CambiarEstadoButton } from './CambiarEstadoButton';
import { EstadoBadge } from './EstadoBadge';

const fecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

interface Props {
  solicitudes: Solicitud[];
  onVerDetalle(id: string): void;
  onUpdated(s: Solicitud): void;
  onError(message: string): void;
}

export function SolicitudesTable({ solicitudes, onVerDetalle, onUpdated, onError }: Props) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Residente</th>
            <th>Apartamento</th>
            <th>Tipo de servicio</th>
            <th>Descripción</th>
            <th>Estado</th>
            <th>Fecha de creación</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {solicitudes.map((s) => (
            <tr key={s.id}>
              <td>
                <code title={s.id}>{s.id.slice(0, 8)}</code>
              </td>
              <td>{s.residenteNombre}</td>
              <td>{s.apartamento}</td>
              <td>{TIPO_SERVICIO_LABEL[s.tipoServicio]}</td>
              <td className="cell-desc" title={s.descripcion}>
                {s.descripcion}
              </td>
              <td>
                <EstadoBadge estado={s.estado} />
              </td>
              <td className="nowrap">{fecha.format(new Date(s.fechaCreacion))}</td>
              <td>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onVerDetalle(s.id)}
                    title="Ver detalle"
                    aria-label={`Ver detalle de la solicitud ${s.id.slice(0, 8)}`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                  <CambiarEstadoButton solicitud={s} onUpdated={onUpdated} onError={onError} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
