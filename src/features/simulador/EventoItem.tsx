import {
  FileCheck2,
  FilePlus2,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { formatearHora, formatearHoraRelativa } from "../../lib/formatters";
import type { EventoTiempoReal } from "../../types/api";

interface EventoItemProps {
  evento: EventoTiempoReal;
  ahoraMs: number;
}

interface ConfigEvento {
  etiqueta: string;
  variante: "info" | "danger" | "success" | "accent" | "warning" | "neutral";
  icono: typeof Radio;
}

const CONFIG_EVENTOS: Record<string, ConfigEvento> = {
  sancion_anticheat_aplicada: {
    etiqueta: "Sanción Anticheat aplicada",
    variante: "danger",
    icono: ShieldAlert,
  },
  sancion_anticheat_levantada: {
    etiqueta: "Sanción Anticheat levantada",
    variante: "success",
    icono: ShieldCheck,
  },
  evidencia_registrada: {
    etiqueta: "Evidencia registrada",
    variante: "info",
    icono: FilePlus2,
  },
  evidencia_revisada: {
    etiqueta: "Evidencia revisada",
    variante: "accent",
    icono: FileCheck2,
  },
  conexion_establecida: {
    etiqueta: "Conexión establecida",
    variante: "success",
    icono: Wifi,
  },
};

const CLAVES_ID = new Set([
  "id",
  "jugadorId",
  "sancionId",
  "evidenciaId",
  "partidoId",
  "equipoId",
  "torneoId",
]);

function formatearValorDato(valor: unknown): string {
  if (valor === null || valor === undefined) return "—";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (typeof valor === "string" || typeof valor === "number") return String(valor);
  return JSON.stringify(valor);
}

export function EventoItem({ evento, ahoraMs }: EventoItemProps) {
  const config = CONFIG_EVENTOS[evento.evento] ?? {
    etiqueta: evento.evento,
    variante: "info" as const,
    icono: Radio,
  };
  const Icono = config.icono;
  const entradas = Object.entries(evento.datos).filter(([clave]) => !CLAVES_ID.has(clave));

  return (
    <li className="glass animate-evento-nuevo rounded-md p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variante={config.variante}
            icono={<Icono className="h-3.5 w-3.5" strokeWidth={1.5} />}
          >
            {config.etiqueta}
          </Badge>
          <ServiceBadge origen="Django" />
          <span className="font-mono text-[11px] text-faint">{evento.evento}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <span>{formatearHoraRelativa(evento.recibidoEn, ahoraMs)}</span>
          <span className="text-faint">·</span>
          <time dateTime={evento.recibidoEn}>{formatearHora(evento.recibidoEn)}</time>
        </div>
      </div>

      {entradas.length > 0 && (
        <dl className="mt-3 grid gap-x-4 gap-y-2 border-t border-border/60 pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {entradas.map(([clave, valor]) => (
            <div key={clave} className="flex min-w-0 items-center gap-1.5">
              <dt className="shrink-0 text-muted">{clave}:</dt>
              <dd className="min-w-0 truncate text-foreground">
                <span className="font-mono">{formatearValorDato(valor)}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}
