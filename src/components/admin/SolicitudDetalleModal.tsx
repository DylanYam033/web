import { useEffect, useRef, useState } from 'react';
import { solicitudesApi } from '../../lib/api';
import {
  ESTADOS,
  ESTADO_LABEL,
  TIPO_SERVICIO_LABEL,
  type Solicitud,
  type SolicitudDetalle,
} from '../../types/solicitud';
import { CambiarEstadoButton } from './CambiarEstadoButton';
import { EstadoBadge } from './EstadoBadge';

const fecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' });

type Detalle = { id: string } & ({ status: 'ok'; data: SolicitudDetalle } | { status: 'error'; message: string });

interface Props {
  id: string;
  onClose(): void;
  onUpdated(s: Solicitud): void;
  onError(message: string): void;
}

export function SolicitudDetalleModal({ id, onClose, onUpdated, onError }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [detalle, setDetalle] = useState<Detalle | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    let cancelled = false;
    solicitudesApi
      .obtener(id)
      .then((data) => !cancelled && setDetalle({ id, status: 'ok', data }))
      .catch((e: Error) => !cancelled && setDetalle({ id, status: 'error', message: e.message }));
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const actual = detalle?.id === id ? detalle : null;

  function handleUpdated(s: Solicitud) {
    // La respuesta del PATCH no trae fotos: se conservan las ya cargadas
    setDetalle((d) => (d?.status === 'ok' ? { ...d, data: { ...d.data, ...s } } : d));
    onUpdated(s);
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      aria-labelledby="detalle-titulo"
    >
      <div className="modal-body">
        <header className="modal-header">
          <div>
            <h2 id="detalle-titulo">Detalle de la solicitud</h2>
            <code className="modal-id">{id}</code>
          </div>
          <button type="button" className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Cerrar">
            ×
          </button>
        </header>

        {!actual && <p className="page-status">Cargando detalle…</p>}

        {actual?.status === 'error' && (
          <div className="page-status">
            <p>{actual.message}</p>
            <button type="button" className="btn btn-primary" onClick={() => setReloadKey((k) => k + 1)}>
              Reintentar
            </button>
          </div>
        )}

        {actual?.status === 'ok' && (
          <>
            <ol className="stepper" aria-label="Progreso">
              {ESTADOS.map((e, i) => {
                const idx = ESTADOS.indexOf(actual.data.estado);
                const cls = i < idx ? 'step-done' : i === idx ? 'step-current' : '';
                return (
                  <li key={e} className={`step ${cls}`}>
                    <span className="step-dot">{i < idx ? '✓' : i + 1}</span>
                    {ESTADO_LABEL[e]}
                  </li>
                );
              })}
            </ol>

            <dl className="detail-grid">
              <dt>Estado</dt>
              <dd>
                <EstadoBadge estado={actual.data.estado} />
              </dd>
              <dt>Residente</dt>
              <dd>{actual.data.residenteNombre}</dd>
              <dt>Apartamento</dt>
              <dd>{actual.data.apartamento}</dd>
              <dt>Tipo de servicio</dt>
              <dd>{TIPO_SERVICIO_LABEL[actual.data.tipoServicio]}</dd>
              <dt>Fecha de creación</dt>
              <dd>{fecha.format(new Date(actual.data.fechaCreacion))}</dd>
              <dt>Última actualización</dt>
              <dd>{fecha.format(new Date(actual.data.fechaActualizacion))}</dd>
            </dl>

            <div className="detail-desc">
              <h3>Descripción</h3>
              <p>{actual.data.descripcion}</p>
            </div>

            <div className="detail-desc">
              <h3>Fotos del residente</h3>
              {actual.data.adjuntos.length === 0 ? (
                <p className="muted">El residente no adjuntó fotos.</p>
              ) : (
                <div className="detail-fotos">
                  {actual.data.adjuntos.map((a, i) => (
                    <a key={a.id} href={a.url} target="_blank" rel="noreferrer" title="Abrir en tamaño completo">
                      <img src={a.url} alt={`Foto ${i + 1} de la solicitud`} loading="lazy" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => dialogRef.current?.close()}>
                Cerrar
              </button>
              <CambiarEstadoButton solicitud={actual.data} onUpdated={handleUpdated} onError={onError} />
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
