import { useState } from 'react';
import { solicitudesApi } from '../../lib/api';
import { siguienteEstado } from '../../lib/domain/estados';
import type { EstadoSolicitud, Solicitud } from '../../types/solicitud';

const ACCION_LABEL: Partial<Record<EstadoSolicitud, string>> = {
  en_proceso: 'Iniciar atención',
  finalizada: 'Finalizar',
};

interface Props {
  solicitud: Solicitud;
  onUpdated(s: Solicitud): void;
  onError(message: string): void;
}

export function CambiarEstadoButton({ solicitud, onUpdated, onError }: Props) {
  const [saving, setSaving] = useState(false);
  const siguiente = siguienteEstado(solicitud.estado);

  if (!siguiente) return <span className="muted">Cerrada</span>;

  async function onClick() {
    setSaving(true);
    try {
      onUpdated(await solicitudesApi.cambiarEstado(solicitud.id, siguiente!));
    } catch (e) {
      onError(e instanceof Error ? e.message : 'No se pudo actualizar el estado');
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button"
      className={`btn ${siguiente === 'finalizada' ? 'btn-success' : 'btn-primary'} btn-sm`}
      onClick={onClick}
      disabled={saving}
    >
      {saving ? 'Guardando…' : ACCION_LABEL[siguiente]}
    </button>
  );
}
