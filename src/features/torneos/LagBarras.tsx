import { formatearMs } from "../../lib/formatters";
import type { EventLoopLagMetricas } from "../../types/api";

interface LagBarrasProps {
  metricas: EventLoopLagMetricas;
  escalaMaxMs: number;
  alerta?: boolean;
}

export function LagBarras({ metricas, escalaMaxMs, alerta = false }: LagBarrasProps) {
  const filas = [
    { etiqueta: "p50", valor: metricas.p50Ms },
    { etiqueta: "p95", valor: metricas.p95Ms },
    { etiqueta: "p99", valor: metricas.p99Ms },
    { etiqueta: "max", valor: metricas.maxMs },
  ];

  const base = Math.max(escalaMaxMs, 50);

  return (
    <div className="space-y-2">
      {filas.map((fila) => {
        const ancho = Math.min(100, Math.max(2, (fila.valor / base) * 100));
        const critico = alerta || fila.valor >= 100;
        return (
          <div key={fila.etiqueta} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono uppercase text-muted">{fila.etiqueta}</span>
              <span className={`font-mono ${critico ? "text-danger" : "text-success"}`}>
                {formatearMs(fila.valor)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-strong">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  critico ? "bg-danger" : "bg-success"
                }`}
                style={{ width: `${ancho}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
