import { useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Skeleton } from "../../components/ui/Skeleton";
import { useEstadisticasEvidencias, useVerificarIntegridad } from "../../hooks/useEvidencias";
import { useToast } from "../../context/ToastContext";
import { formatearBytes, formatearFecha } from "../../lib/formatters";
import type { VerificarIntegridadRespuesta } from "../../types/api";

interface EvidenciasEstadisticasProps {
  habilitado: boolean;
}

export function EvidenciasEstadisticas({ habilitado }: EvidenciasEstadisticasProps) {
  const { data, isLoading } = useEstadisticasEvidencias(habilitado);
  const verificar = useVerificarIntegridad();
  const { mostrarExito, mostrarError } = useToast();
  const [auditoria, setAuditoria] = useState<VerificarIntegridadRespuesta | null>(null);

  if (!habilitado) return null;

  async function manejarAuditoriaGlobal() {
    try {
      const resultado = await verificar.mutateAsync({});
      setAuditoria(resultado);
      if (resultado.esIntegro) {
        mostrarExito(
          "Integridad verificada",
          `${resultado.integras} de ${resultado.total} evidencias coinciden con su SHA-256.`
        );
      } else {
        mostrarError(
          new Error(
            `Se detectaron ${resultado.corruptas.length} corruptas y ${resultado.faltantes.length} faltantes.`
          ),
          "Django"
        );
      }
    } catch (error) {
      mostrarError(error, "Django");
    }
  }

  return (
    <Card
      titulo="Resumen de evidencias"
      descripcion="Métricas agregadas y auditoría criptográfica SHA-256 en almacenamiento."
      acciones={
        <div className="flex items-center gap-2">
          <ServiceBadge origen="Django" />
          <Button
            variante="secondary"
            tamano="sm"
            cargando={verificar.isPending}
            onClick={() => void manejarAuditoriaGlobal()}
          >
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            Auditar todo
          </Button>
        </div>
      }
    >
      {isLoading || !data ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-border bg-surface p-3">
              <p className="text-xs text-muted">Total registradas</p>
              <p className="mt-1 text-xl font-semibold text-foreground">{data.total}</p>
            </div>
            <div className="rounded-md border border-border bg-surface p-3">
              <p className="text-xs text-muted">Pendientes / Aprobadas</p>
              <p className="mt-1 text-xl font-semibold text-foreground">
                <span className="text-warning">{data.porEstado.PENDIENTE}</span>
                <span className="mx-1.5 text-faint">/</span>
                <span className="text-success">{data.porEstado.APROBADA}</span>
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface p-3">
              <p className="text-xs text-muted">Rechazadas</p>
              <p className="mt-1 text-xl font-semibold text-danger">{data.porEstado.RECHAZADA}</p>
            </div>
            <div className="rounded-md border border-border bg-surface p-3">
              <p className="text-xs text-muted">Almacenamiento</p>
              <p className="mt-1 text-xl font-semibold text-foreground">
                {formatearBytes(data.tamanoTotalBytes)}
              </p>
              {data.ultimaEvidenciaEn && (
                <p className="text-[11px] text-faint">
                  Última: {formatearFecha(data.ultimaEvidenciaEn)}
                </p>
              )}
            </div>
          </div>

          {auditoria && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs ${
                auditoria.esIntegro
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-danger/40 bg-danger/10 text-danger"
              }`}
            >
              <div className="flex items-center gap-2">
                {auditoria.esIntegro ? (
                  <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                )}
                <span>
                  Auditoría SHA-256: {auditoria.integras}/{auditoria.total} íntegras
                  {auditoria.corruptas.length > 0 && ` · ${auditoria.corruptas.length} alteradas`}
                  {auditoria.faltantes.length > 0 && ` · ${auditoria.faltantes.length} faltantes`}
                </span>
              </div>
              <Badge variante={auditoria.esIntegro ? "success" : "danger"}>
                {auditoria.esIntegro ? "Íntegro" : "Alterado"}
              </Badge>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
