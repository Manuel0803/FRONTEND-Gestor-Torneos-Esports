import { useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { useHealth } from "../../hooks/useHealth";
import { formatearMs } from "../../lib/formatters";
import { Badge, ServiceBadge } from "../ui/Badge";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";

export function ServiceStatus() {
  const [abierto, setAbierto] = useState(false);
  const { data: servicios, isLoading, isFetching, refetch } = useHealth();

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Ver estado de servicios"
        className="glass flex h-10 items-center gap-2.5 rounded-md px-3 text-xs text-muted hover:border-border-strong hover:text-foreground"
      >
        <Activity className="h-4 w-4 text-accent" strokeWidth={1.5} />
        <span className="hidden sm:inline font-medium">Servicios</span>
        <span className="flex items-center gap-1.5">
          {isLoading || !servicios ? (
            <>
              <span className="h-2 w-2 animate-pulse rounded-full bg-faint" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-faint" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-faint" />
            </>
          ) : (
            servicios.map((s) => (
              <span
                key={s.id}
                title={`${s.nombre}: ${s.ok ? "OK" : "Sin conexión"} (${formatearMs(s.latenciaMs)})`}
                className={`h-2 w-2 rounded-full ${s.ok ? "bg-success" : "bg-danger"}`}
              />
            ))
          )}
        </span>
      </button>

      <Modal
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        titulo="Estado de servicios"
        descripcion="Monitoreo automático cada 10 segundos de Express y Django."
      >
        <div className="space-y-3">
          {isLoading ? (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          ) : (
            (servicios ?? []).map((servicio) => (
              <div
                key={servicio.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {servicio.nombre}
                    </span>
                    <ServiceBadge origen={servicio.origen} />
                  </div>
                  <p className="text-xs text-muted">
                    Latencia:{" "}
                    <span className="font-mono text-foreground">
                      {formatearMs(servicio.latenciaMs)}
                    </span>
                    {servicio.eventLoopLagMs !== undefined && (
                      <>
                        {" · "}Event loop lag:{" "}
                        <span className="font-mono text-foreground">
                          {formatearMs(servicio.eventLoopLagMs)}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <Badge variante={servicio.ok ? "success" : "danger"}>
                  {servicio.ok ? "OK" : "Caído"}
                </Badge>
              </div>
            ))
          )}
        </div>
        <div className="mt-5 flex justify-end">
          <Button
            variante="secondary"
            tamano="sm"
            cargando={isFetching}
            icono={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
            onClick={() => void refetch()}
          >
            Actualizar ahora
          </Button>
        </div>
      </Modal>
    </>
  );
}
