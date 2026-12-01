import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Skeleton } from "../../components/ui/Skeleton";
import type { EstadoSimulador, ModoSimulador } from "../../types/api";

interface SelectorModoSimuladorProps {
  estado?: EstadoSimulador;
  cargando: boolean;
  error: boolean;
  actualizando: boolean;
  soloLectura?: boolean;
  alReintentar: () => void;
  alCambiarModo: (modo: ModoSimulador, latenciaMs?: number) => void;
}

const OPCIONES_MODO: {
  modo: ModoSimulador;
  etiqueta: string;
  descripcion: string;
  icono: typeof CheckCircle2;
  variante: "success" | "warning" | "danger";
}[] = [
  {
    modo: "normal",
    etiqueta: "Normal",
    descripcion: "Responde sin demora artificial ni fallas simuladas.",
    icono: CheckCircle2,
    variante: "success",
  },
  {
    modo: "timeout",
    etiqueta: "Timeout",
    descripcion: "Retrasa la respuesta (>3000 ms) para forzar corte Fail-Closed.",
    icono: Clock,
    variante: "warning",
  },
  {
    modo: "error_500",
    etiqueta: "Error 500",
    descripcion: "Devuelve HTTP 500 inmediato en la verificación externa.",
    icono: AlertTriangle,
    variante: "danger",
  },
];

export function SelectorModoSimulador({
  estado,
  cargando,
  error,
  actualizando,
  soloLectura = false,
  alReintentar,
  alCambiarModo,
}: SelectorModoSimuladorProps) {
  const [latenciaTimeout, setLatenciaTimeout] = useState("3500");

  const opcionActiva = OPCIONES_MODO.find((op) => op.modo === estado?.modo);

  const manejarSeleccion = (modo: ModoSimulador) => {
    if (modo === "timeout") {
      const parsed = Number.parseInt(latenciaTimeout, 10);
      const latencia = Number.isNaN(parsed) || parsed < 0 ? 3500 : parsed;
      alCambiarModo(modo, latencia);
      return;
    }
    alCambiarModo(modo, 0);
  };

  return (
    <Card
      titulo="Estado del simulador externo"
      descripcion="Controla cómo responde Django cuando Express verifica identidades en una inscripción."
      acciones={
        <div className="flex items-center gap-2">
          <ServiceBadge origen="Django" />
          {opcionActiva && (
            <Badge variante={opcionActiva.variante} punto>
              {opcionActiva.etiqueta}
            </Badge>
          )}
        </div>
      }
    >
      {cargando ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
          <span>No se pudo consultar GET /api/estado-simulador en Django.</span>
          <Button
            variante="secondary"
            tamano="sm"
            onClick={alReintentar}
            icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
          >
            Reintentar
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            role="radiogroup"
            aria-label="Modo del simulador Fail-Closed"
            className="grid gap-3 sm:grid-cols-3"
          >
            {OPCIONES_MODO.map((opcion) => {
              const Icono = opcion.icono;
              const activo = estado?.modo === opcion.modo;
              return (
                <button
                  key={opcion.modo}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  disabled={actualizando || soloLectura}
                  onClick={() => manejarSeleccion(opcion.modo)}
                  className={`flex flex-col items-start gap-2 rounded-md border p-4 text-left transition-colors disabled:opacity-50 ${
                    activo
                      ? "border-accent bg-accent-soft text-foreground"
                      : "border-border bg-surface text-muted hover:border-border-strong hover:bg-surface-hover hover:text-foreground"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <Icono className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      {opcion.etiqueta}
                    </span>
                    <span className="font-mono text-[11px] uppercase text-faint">
                      {opcion.modo}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {opcion.descripcion}
                  </p>
                </button>
              );
            })}
          </div>

          {soloLectura && (
            <p className="text-xs text-muted">
              Solo el rol <strong className="text-foreground">Organizador</strong> puede cambiar el modo del simulador. Como Capitán podés disparar la inscripción de prueba abajo.
            </p>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
            <div className="w-full max-w-[220px]">
              <Input
                etiqueta="Latencia para modo timeout (ms)"
                type="number"
                min={0}
                step={250}
                disabled={soloLectura}
                value={latenciaTimeout}
                onChange={(e) => setLatenciaTimeout(e.target.value)}
                ayuda="Express corta por Fail-Closed si supera 3000 ms."
              />
            </div>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span>
                Latencia activa:{" "}
                <strong className="font-mono text-foreground">
                  {estado?.latenciaMs ?? 0} ms
                </strong>
              </span>
              {!soloLectura && estado?.modo === "timeout" && (
                <Button
                  variante="secondary"
                  tamano="sm"
                  cargando={actualizando}
                  onClick={() => manejarSeleccion("timeout")}
                >
                  Aplicar latencia
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
