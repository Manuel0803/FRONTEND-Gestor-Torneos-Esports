import { useEffect, useState } from "react";
import {
  Activity,
  Radio,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { DJANGO_WS_URL } from "../../api/ws";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Select } from "../../components/ui/Input";
import { useToast } from "../../context/ToastContext";
import { useEventosEnVivo } from "../../hooks/useEventosEnVivo";
import { formatearHora } from "../../lib/formatters";
import type { EstadoConexionWs } from "../../types/api";
import { EventoItem } from "./EventoItem";

const ESTADO_UI: Record<
  EstadoConexionWs,
  { etiqueta: string; variante: "success" | "warning" | "info" | "danger" }
> = {
  conectado: { etiqueta: "Conectado", variante: "success" },
  conectando: { etiqueta: "Conectando", variante: "info" },
  reconectando: { etiqueta: "Reconectando", variante: "warning" },
  desconectado: { etiqueta: "Desconectado", variante: "danger" },
};

const OPCIONES_FILTRO = [
  { value: "", label: "Todos los eventos" },
  { value: "sancion_anticheat_aplicada", label: "Sanción aplicada" },
  { value: "sancion_anticheat_levantada", label: "Sanción levantada" },
  { value: "evidencia_registrada", label: "Evidencia registrada" },
  { value: "evidencia_revisada", label: "Evidencia revisada" },
  { value: "conexion_establecida", label: "Conexión establecida" },
];

export function EventosEnVivoFeed() {
  const { mostrarExito } = useToast();
  const {
    estado,
    intentoReconexion,
    eventos,
    ultimoPongEn,
    reconectar,
    enviarPing,
    limpiar,
  } = useEventosEnVivo();

  const [filtroTipo, setFiltroTipo] = useState("");
  const [ahoraMs, setAhoraMs] = useState(() => Date.now());

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setAhoraMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, []);

  const estadoVisual = ESTADO_UI[estado];
  const eventosFiltrados = filtroTipo
    ? eventos.filter((ev) => ev.evento === filtroTipo)
    : eventos;

  const manejarPing = () => {
    if (enviarPing()) {
      mostrarExito("Ping enviado", "Esperando respuesta pong del canal WebSocket.");
    }
  };

  return (
    <div className="space-y-6">
      <Card
        titulo="Estado del canal WebSocket"
        descripcion={DJANGO_WS_URL}
        acciones={
          <div className="flex flex-wrap items-center gap-2">
            <ServiceBadge origen="Django" />
            <Badge
              variante={estadoVisual.variante}
              punto
              icono={
                estado === "conectado" ? (
                  <Wifi className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                )
              }
            >
              {estadoVisual.etiqueta}
              {estado === "reconectando" && intentoReconexion > 0
                ? ` (#${intentoReconexion})`
                : ""}
            </Badge>
          </div>
        }
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:max-w-xs">
            <Select
              etiqueta="Filtrar por tipo de evento"
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              opciones={OPCIONES_FILTRO}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variante="neutral">
              {eventosFiltrados.length} / 50 eventos
            </Badge>
            {ultimoPongEn && (
              <span className="font-mono text-xs text-muted">
                Pong: {formatearHora(ultimoPongEn)}
              </span>
            )}
            <Button
              variante="secondary"
              tamano="sm"
              disabled={estado !== "conectado"}
              onClick={manejarPing}
              icono={<Activity className="h-4 w-4" strokeWidth={1.5} />}
            >
              Ping
            </Button>
            <Button
              variante="secondary"
              tamano="sm"
              onClick={reconectar}
              icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
            >
              Reconectar
            </Button>
            {eventos.length > 0 && (
              <Button
                variante="ghost"
                tamano="sm"
                onClick={limpiar}
                icono={<Trash2 className="h-4 w-4" strokeWidth={1.5} />}
              >
                Limpiar
              </Button>
            )}
          </div>
        </div>
      </Card>

      {eventosFiltrados.length === 0 ? (
        <EmptyState
          icono={<Radio className="h-5 w-5" strokeWidth={1.5} />}
          titulo={
            estado === "conectado"
              ? "Esperando eventos en tiempo real"
              : "Sin conexión al canal WebSocket"
          }
          descripcion={
            estado === "conectado"
              ? "Cuando se apliquen o levanten sanciones Anticheat o se revisen evidencias en Django, aparecerán acá al instante."
              : "Verificá que Django esté corriendo con Daphne en el puerto 8000 y reintentá la conexión."
          }
          accion={
            estado !== "conectado" ? (
              <Button
                variante="secondary"
                onClick={reconectar}
                icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
              >
                Reintentar conexión
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul
          aria-live="polite"
          aria-label="Feed de eventos en vivo"
          className="space-y-3"
        >
          {eventosFiltrados.map((ev) => (
            <EventoItem key={ev.id} evento={ev} ahoraMs={ahoraMs} />
          ))}
        </ul>
      )}
    </div>
  );
}
