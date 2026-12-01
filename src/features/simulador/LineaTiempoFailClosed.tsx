import {
  Activity,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { CopyableId } from "../../components/ui/CopyableId";
import { EmptyState } from "../../components/ui/EmptyState";
import { formatearHora, formatearMs } from "../../lib/formatters";
import type { PruebaFailClosedRegistro } from "../../types/api";

interface LineaTiempoFailClosedProps {
  registros: PruebaFailClosedRegistro[];
  alLimpiar: () => void;
}

export function LineaTiempoFailClosed({
  registros,
  alLimpiar,
}: LineaTiempoFailClosedProps) {
  return (
    <Card
      titulo="Línea de tiempo de pruebas"
      descripcion="Resultados de cada intento de inscripción contra Express según el modo del simulador."
      acciones={
        registros.length > 0 ? (
          <Button
            variante="ghost"
            tamano="sm"
            onClick={alLimpiar}
            icono={<Trash2 className="h-4 w-4" strokeWidth={1.5} />}
          >
            Limpiar
          </Button>
        ) : undefined
      }
    >
      {registros.length === 0 ? (
        <EmptyState
          icono={<Activity className="h-5 w-5" strokeWidth={1.5} />}
          titulo="Sin pruebas ejecutadas"
          descripcion="Seleccioná un modo en el simulador y dispará una inscripción de prueba para observar la respuesta."
        />
      ) : (
        <ol className="space-y-3" aria-label="Historial de pruebas Fail-Closed">
          {registros.map((item) => (
            <li
              key={item.id}
              className={`rounded-md border p-4 ${
                item.exito
                  ? "border-success/30 bg-success/5"
                  : item.esFailClosed
                    ? "border-danger/40 bg-danger/10"
                    : "border-warning/30 bg-warning/5"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {item.exito ? (
                    <Badge
                      variante="success"
                      icono={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    >
                      HTTP {item.status}
                    </Badge>
                  ) : item.esFailClosed ? (
                    <Badge
                      variante="danger"
                      icono={<ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    >
                      HTTP {item.status} · Fail-Closed
                    </Badge>
                  ) : (
                    <Badge
                      variante="warning"
                      icono={<XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    >
                      HTTP {item.status}
                    </Badge>
                  )}
                  <ServiceBadge origen="Express" />
                  <Badge variante="neutral">Modo: {item.modoSimulador}</Badge>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {formatearMs(item.duracionMs)}
                  </span>
                  <span>{formatearHora(item.iniciadoEn)}</span>
                </div>
              </div>

              <div className="mt-2.5 space-y-1">
                <p className="text-sm font-medium text-foreground">{item.titulo}</p>
                <p className="text-xs text-muted">{item.detalle}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-2.5 text-xs text-muted">
                <span>
                  Torneo: <strong className="text-foreground">{item.torneoNombre}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  Equipo:
                  <CopyableId valor={item.equipoId} />
                </span>
                {item.correlationId && (
                  <span className="inline-flex items-center gap-1.5">
                    correlationId:
                    <CopyableId valor={item.correlationId} />
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
