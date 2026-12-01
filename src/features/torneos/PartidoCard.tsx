import { Trophy } from "lucide-react";
import type { PartidoPublico } from "../../types/api";
import { EstadoPartidoBadge } from "./EstadoTorneoBadge";

interface FilaEquipoProps {
  nombre: string | null;
  esGanador: boolean;
  esBye: boolean;
}

function FilaEquipo({ nombre, esGanador, esBye }: FilaEquipoProps) {
  const etiqueta = nombre ?? (esBye ? "Descanso (BYE)" : "Por definir");
  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-xs ${
        esGanador
          ? "bg-success/15 font-semibold text-foreground"
          : nombre
            ? "bg-surface text-foreground"
            : "bg-surface/40 italic text-faint"
      }`}
    >
      <span className="truncate" title={etiqueta}>
        {etiqueta}
      </span>
      {esGanador && <Trophy className="h-3.5 w-3.5 shrink-0 text-success" strokeWidth={1.75} />}
    </div>
  );
}

export function PartidoCard({ partido }: { partido: PartidoPublico }) {
  const enDisputa = partido.estado === "EN_DISPUTA";
  const claseBorde = enDisputa
    ? "border-info/70 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]"
    : "border-border";

  return (
    <article
      className={`glass w-64 shrink-0 rounded-md border p-3 transition-colors ${claseBorde} ${
        partido.esBye ? "opacity-60" : ""
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-faint">
          R{partido.ronda} · #{partido.posicionEnRonda}
        </span>
        <EstadoPartidoBadge estado={partido.estado} esBye={partido.esBye} />
      </div>

      <div className="space-y-1.5">
        <FilaEquipo
          nombre={partido.equipoANombre ?? (partido.equipoAId ? `Equipo ${partido.equipoAId.slice(0, 6)}` : null)}
          esGanador={Boolean(partido.ganadorId && partido.ganadorId === partido.equipoAId)}
          esBye={false}
        />
        <FilaEquipo
          nombre={partido.equipoBNombre ?? (partido.equipoBId ? `Equipo ${partido.equipoBId.slice(0, 6)}` : null)}
          esGanador={Boolean(partido.ganadorId && partido.ganadorId === partido.equipoBId)}
          esBye={partido.esBye}
        />
      </div>

      {partido.slotSiguiente && (
        <div className="mt-2.5 flex justify-end border-t border-border/60 pt-2">
          <span className="font-mono text-[10px] text-faint">Avanza a {partido.slotSiguiente}</span>
        </div>
      )}
    </article>
  );
}
