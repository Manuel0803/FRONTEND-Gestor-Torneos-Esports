import { useState } from "react";
import {
  ExternalLink,
  Gavel,
  ImageOff,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { apiDjango } from "../../api/apiDjango";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { CopyableId } from "../../components/ui/CopyableId";
import { EstadoEvidenciaBadge } from "./EstadoEvidenciaBadge";
import { useVerificarIntegridad } from "../../hooks/useEvidencias";
import { useToast } from "../../context/ToastContext";
import { formatearBytes, formatearFecha } from "../../lib/formatters";
import type { Evidencia } from "../../types/api";

interface EvidenciaCardProps {
  evidencia: Evidencia;
  nombrePartido?: string;
  nombreEquipo?: string;
  puedeRevisar: boolean;
  alRevisar: (evidencia: Evidencia) => void;
  alEliminar: (evidencia: Evidencia) => void;
}

export function EvidenciaCard({
  evidencia,
  nombrePartido,
  nombreEquipo,
  puedeRevisar,
  alRevisar,
  alEliminar,
}: EvidenciaCardProps) {
  const [imagenRota, setImagenRota] = useState(false);
  const [estadoIntegridad, setEstadoIntegridad] = useState<"integra" | "corrupta" | "faltante" | null>(null);
  const verificar = useVerificarIntegridad();
  const { mostrarExito, mostrarError } = useToast();

  const urlCompleta =
    evidencia.origen === "CARGA"
      ? `${apiDjango.baseUrl}${evidencia.url}`
      : evidencia.url;

  async function manejarVerificar() {
    try {
      const res = await verificar.mutateAsync({ ids: [evidencia.id] });
      if (res.esIntegro) {
        setEstadoIntegridad("integra");
        mostrarExito("Integridad verificada", "El hash SHA-256 coincide con el archivo almacenado.");
      } else if (res.faltantes.includes(evidencia.id)) {
        setEstadoIntegridad("faltante");
        mostrarError(new Error("El archivo físico no se encuentra en disco."), "Django");
      } else {
        setEstadoIntegridad("corrupta");
        mostrarError(new Error("El hash SHA-256 actual no coincide con el original."), "Django");
      }
    } catch (error) {
      mostrarError(error, "Django");
    }
  }

  return (
    <article className="glass flex flex-col gap-3 rounded-lg p-4 transition-colors hover:border-border-strong">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <EstadoEvidenciaBadge estado={evidencia.estadoRevision} />
          <Badge variante="neutral">{evidencia.origen}</Badge>
        </div>
        <ServiceBadge origen="Django" />
      </div>

      {evidencia.origen === "CARGA" && !imagenRota ? (
        <a
          href={urlCompleta}
          target="_blank"
          rel="noreferrer"
          className="group relative block overflow-hidden rounded-md border border-border bg-black/40"
        >
          <img
            src={urlCompleta}
            alt={`Captura de evidencia ${evidencia.id}`}
            onError={() => setImagenRota(true)}
            className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </a>
      ) : (
        <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface px-3 text-center text-xs text-muted">
          <ImageOff className="h-5 w-5 text-faint" strokeWidth={1.5} />
          <a
            href={urlCompleta}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Abrir enlace de evidencia
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </div>
      )}

      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">SHA-256</span>
          <CopyableId valor={evidencia.sha256} />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Partido</span>
          {nombrePartido ? (
            <span className="truncate font-medium text-foreground" title={nombrePartido}>
              {nombrePartido}
            </span>
          ) : (
            <CopyableId valor={evidencia.partidoId} />
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted">Equipo</span>
          {nombreEquipo ? (
            <span className="truncate font-medium text-foreground" title={nombreEquipo}>
              {nombreEquipo}
            </span>
          ) : (
            <CopyableId valor={evidencia.equipoId} />
          )}
        </div>
        <div className="flex items-center justify-between gap-2 text-faint">
          <span>{formatearBytes(evidencia.tamanoBytes)}</span>
          <span>{formatearFecha(evidencia.creadoEn)}</span>
        </div>
      </div>

      {evidencia.motivoRevision && (
        <p className="rounded-md border border-border bg-surface px-2.5 py-2 text-xs text-muted">
          Dictamen: <span className="text-foreground">{evidencia.motivoRevision}</span>
        </p>
      )}

      {estadoIntegridad && (
        <div
          className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
            estadoIntegridad === "integra"
              ? "border-success/40 bg-success/10 text-success"
              : "border-danger/40 bg-danger/10 text-danger"
          }`}
        >
          {estadoIntegridad === "integra" ? (
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          )}
          <span>
            {estadoIntegridad === "integra"
              ? "integridad: true (SHA-256 válido)"
              : estadoIntegridad === "faltante"
                ? "integridad: false (archivo faltante)"
                : "integridad: false (archivo alterado)"}
          </span>
        </div>
      )}

      {puedeRevisar && (
        <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
          <Button
            variante="secondary"
            tamano="sm"
            cargando={verificar.isPending}
            onClick={() => void manejarVerificar()}
          >
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            Verificar SHA-256
          </Button>
          {evidencia.estadoRevision === "PENDIENTE" && (
            <Button variante="primary" tamano="sm" onClick={() => alRevisar(evidencia)}>
              <Gavel className="h-3.5 w-3.5" strokeWidth={1.5} />
              Dictaminar
            </Button>
          )}
          {evidencia.estadoRevision !== "APROBADA" && (
            <Button variante="danger" tamano="sm" onClick={() => alEliminar(evidencia)}>
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Eliminar
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
