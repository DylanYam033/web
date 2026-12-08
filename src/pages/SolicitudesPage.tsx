import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { solicitudesApi } from '../lib/api';
import { EstadoFilter } from '../components/admin/EstadoFilter';
import { SolicitudesTable } from '../components/admin/SolicitudesTable';
import { SolicitudDetalleModal } from '../components/admin/SolicitudDetalleModal';
import { Toast, type ToastMessage } from '../components/Toast';
import {
  ESTADO_LABEL,
  isEstado,
  type EstadoSolicitud,
  type ResumenEstados,
  type Solicitud,
} from '../types/solicitud';

type Carga =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; data: Solicitud[] };

// Resultado asociado a la consulta que lo produjo (filtro + nº de recarga).
// Si la consulta actual no coincide con la última respondida, se está cargando.
type Resultado = { key: string } & ({ status: 'error' } | { status: 'ok'; data: Solicitud[] });

export function SolicitudesPage() {
  const [params, setParams] = useSearchParams();
  const rawEstado = params.get('estado');
  const estado: EstadoSolicitud | null = isEstado(rawEstado) ? rawEstado : null;

  const [reloadKey, setReloadKey] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [resumen, setResumen] = useState<ResumenEstados | null>(null);
  const [resumenVersion, setResumenVersion] = useState(0);
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const key = `${estado ?? 'todas'}#${reloadKey}`;
  const carga: Carga = resultado?.key === key ? resultado : { status: 'loading' };

  useEffect(() => {
    let cancelled = false;
    solicitudesApi
      .listar(estado)
      .then((data) => !cancelled && setResultado({ key, status: 'ok', data }))
      .catch(() => !cancelled && setResultado({ key, status: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [estado, key]);

  // Los contadores se recargan con "Actualizar" y después de cada cambio de estado
  useEffect(() => {
    let cancelled = false;
    solicitudesApi
      .resumen()
      .then((r) => !cancelled && setResumen(r))
      .catch(() => {}); // sin contadores se muestra "–"; la tabla ya informa el error
    return () => {
      cancelled = true;
    };
  }, [reloadKey, resumenVersion]);

  const reintentar = () => setReloadKey((k) => k + 1);
  const cerrarToast = useCallback(() => setToast(null), []);

  function cambiarFiltro(nuevo: EstadoSolicitud | null) {
    setParams(nuevo ? { estado: nuevo } : {});
  }

  function onUpdated(actualizada: Solicitud) {
    setResultado((r) => {
      if (r?.status !== 'ok') return r;
      // Si hay filtro activo y la solicitud ya no lo cumple, sale de la lista
      const data = r.data
        .map((s) => (s.id === actualizada.id ? actualizada : s))
        .filter((s) => !estado || s.estado === estado);
      return { ...r, data };
    });
    setResumenVersion((v) => v + 1);
    setToast({ id: Date.now(), kind: 'success', text: `Solicitud ${actualizada.id.slice(0, 8)} → ${ESTADO_LABEL[actualizada.estado]}` });
  }

  function onError(message: string) {
    setToast({ id: Date.now(), kind: 'error', text: message });
  }

  return (
    <section className="card panel">
      <div className="panel-header">
        <div>
          <h1>Solicitudes de mantenimiento</h1>
          <p className="muted">Gestiona y da seguimiento a las solicitudes de los residentes</p>
        </div>
        <button
          type="button"
          className={`icon-btn ${carga.status === 'loading' ? 'is-spinning' : ''}`}
          onClick={reintentar}
          disabled={carga.status === 'loading'}
          title="Actualizar"
          aria-label="Actualizar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </button>
      </div>

      <EstadoFilter value={estado} resumen={resumen} onChange={cambiarFiltro} />

      {carga.status === 'loading' && <p className="page-status">Cargando solicitudes…</p>}

      {carga.status === 'error' && (
        <div className="page-status">
          <p>No pudimos cargar las solicitudes.</p>
          <button type="button" className="btn btn-primary" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}

      {carga.status === 'ok' && carga.data.length === 0 && (
        <p className="page-status">
          {estado
            ? `No hay solicitudes en estado «${ESTADO_LABEL[estado]}».`
            : 'Aún no hay solicitudes registradas.'}
        </p>
      )}

      {carga.status === 'ok' && carga.data.length > 0 && (
        <SolicitudesTable
          solicitudes={carga.data}
          onVerDetalle={setDetalleId}
          onUpdated={onUpdated}
          onError={onError}
        />
      )}

      {detalleId && (
        <SolicitudDetalleModal
          id={detalleId}
          onClose={() => setDetalleId(null)}
          onUpdated={onUpdated}
          onError={onError}
        />
      )}

      <Toast toast={toast} onClose={cerrarToast} />
    </section>
  );
}
