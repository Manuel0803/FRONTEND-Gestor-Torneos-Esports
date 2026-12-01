import { RotateCcw } from "lucide-react";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import type { OpcionSelector } from "../../hooks/useCatalogoTorneos";
import type { EstadoRevisionEvidencia, FiltrosEvidencias } from "../../types/api";

interface EvidenciasFiltrosProps {
  filtros: FiltrosEvidencias;
  partidoIdFiltro: string;
  opcionesPartidos: OpcionSelector[];
  opcionesEquipos: OpcionSelector[];
  alCambiarFiltros: (filtros: FiltrosEvidencias) => void;
  alCambiarPartidoId: (partidoId: string) => void;
}

const OPCIONES_ESTADO = [
  { value: "", label: "Todos los estados" },
  { value: "PENDIENTE", label: "Pendiente" },
  { value: "APROBADA", label: "Aprobada" },
  { value: "RECHAZADA", label: "Rechazada" },
];

export function EvidenciasFiltros({
  filtros,
  partidoIdFiltro,
  opcionesPartidos,
  opcionesEquipos,
  alCambiarFiltros,
  alCambiarPartidoId,
}: EvidenciasFiltrosProps) {
  const hayFiltros = Boolean(
    filtros.equipoId || filtros.estadoRevision || partidoIdFiltro.trim()
  );

  return (
    <div className="glass rounded-lg p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          etiqueta="Filtrar por Partido"
          opciones={[{ value: "", label: "Todos los partidos" }, ...opcionesPartidos]}
          value={partidoIdFiltro}
          onChange={(e) => alCambiarPartidoId(e.target.value)}
        />
        <Select
          etiqueta="Filtrar por Equipo"
          opciones={[{ value: "", label: "Todos los equipos" }, ...opcionesEquipos]}
          value={filtros.equipoId ?? ""}
          disabled={Boolean(partidoIdFiltro.trim())}
          onChange={(e) =>
            alCambiarFiltros({ ...filtros, equipoId: e.target.value })
          }
        />
        <Select
          etiqueta="Estado de revisión"
          opciones={OPCIONES_ESTADO}
          value={filtros.estadoRevision ?? ""}
          disabled={Boolean(partidoIdFiltro.trim())}
          onChange={(e) =>
            alCambiarFiltros({
              ...filtros,
              estadoRevision: e.target.value as "" | EstadoRevisionEvidencia,
            })
          }
        />
        <div className="flex items-end">
          <Button
            variante="ghost"
            tamano="md"
            disabled={!hayFiltros}
            onClick={() => {
              alCambiarPartidoId("");
              alCambiarFiltros({ equipoId: "", estadoRevision: "" });
            }}
            className="w-full"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            Limpiar filtros
          </Button>
        </div>
      </div>
    </div>
  );
}
