import { TIPO_SERVICIO_LABEL, type Solicitud } from '../../types/solicitud';
import { CambiarEstadoButton } from './CambiarEstadoButton';
import { EstadoBadge } from './EstadoBadge';

const fecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

interface Props {
  solicitudes: Solicitud[];
  onUpdated(s: Solicitud): void;
  onError(message: string): void;
}

export function SolicitudesTable({ solicitudes, onUpdated, onError }: Props) {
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
                <CambiarEstadoButton solicitud={s} onUpdated={onUpdated} onError={onError} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
