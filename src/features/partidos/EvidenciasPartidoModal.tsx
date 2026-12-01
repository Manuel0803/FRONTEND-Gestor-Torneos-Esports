import { AlertCircle, ExternalLink, FileImage } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { ServiceBadge } from "../../components/ui/Badge";
import { CopyableId } from "../../components/ui/CopyableId";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { EstadoEvidenciaBadge } from "../evidencias/EstadoEvidenciaBadge";
import { useEvidenciasPorPartido } from "../../hooks/useEvidencias";
import { apiDjango } from "../../api/apiDjango";
import { formatearFecha } from "../../lib/formatters";
import type { PartidoPublico } from "../../types/api";

interface EvidenciasPartidoModalProps {
  partido: PartidoPublico | null;
  alCerrar: () => void;
}

export function EvidenciasPartidoModal({ partido, alCerrar }: EvidenciasPartidoModalProps) {
  const { data, isLoading, isError } = useEvidenciasPorPartido(partido?.id);

  return (
    <Modal
      abierto={Boolean(partido)}
      alCerrar={alCerrar}
      titulo="Evidencias del partido"
      descripcion="Capturas registradas en el servicio externo Django para este cruce."
    >
      {partido && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs">
            <span className="font-medium text-foreground">
              {partido.equipoANombre ?? "Por definir"} vs {partido.equipoBNombre ?? "Por definir"}
            </span>
            <ServiceBadge origen="Django" />
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : isError ? (
            <EmptyState
              icono={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
              titulo="Error al consultar Django"
              descripcion="No se pudieron obtener las evidencias asociadas a este partido."
            />
          ) : !data || data.resultados.length === 0 ? (
            <EmptyState
              icono={<FileImage className="h-5 w-5 text-muted" strokeWidth={1.5} />}
              titulo="Sin evidencias para este partido"
              descripcion="Ningún equipo subió capturas o enlaces registrados para este encuentro."
            />
          ) : (
            <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {data.resultados.map((ev) => {
                const href = ev.origen === "CARGA" ? `${apiDjango.baseUrl}${ev.url}` : ev.url;
                return (
                  <div
                    key={ev.id}
                    className="space-y-2 rounded-md border border-border bg-surface p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <EstadoEvidenciaBadge estado={ev.estadoRevision} />
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-accent hover:underline"
                      >
                        Abrir captura
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </a>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">SHA-256</span>
                      <CopyableId valor={ev.sha256} />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-faint">
                      <span>Origen: {ev.origen}</span>
                      <span>{formatearFecha(ev.creadoEn)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
