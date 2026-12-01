import { RotateCcw } from "lucide-react";
import { Input, Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import type { FiltrosJugadores } from "../../types/api";

interface JugadoresFiltrosProps {
  filtros: FiltrosJugadores;
  alCambiar: (nuevos: FiltrosJugadores) => void;
}

const OPCIONES_VERIFICADO = [
  { value: "", label: "Todos" },
  { value: "true", label: "Verificados" },
  { value: "false", label: "Sin verificar" },
];

const OPCIONES_REGION = [
  { value: "", label: "Todas las regiones" },
  { value: "LAS", label: "LAS" },
  { value: "LAN", label: "LAN" },
  { value: "BR", label: "BR" },
  { value: "NA", label: "NA" },
  { value: "EUW", label: "EUW" },
];

export function JugadoresFiltros({ filtros, alCambiar }: JugadoresFiltrosProps) {
  const hayFiltros = Boolean(filtros.juego || filtros.region || filtros.verificado);

  return (
    <div className="glass rounded-lg p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          etiqueta="Juego"
          placeholder="Ej: Valorant"
          value={filtros.juego ?? ""}
          onChange={(e) => alCambiar({ ...filtros, juego: e.target.value })}
        />
        <Select
          etiqueta="Región"
          value={filtros.region ?? ""}
          onChange={(e) => alCambiar({ ...filtros, region: e.target.value })}
          opciones={OPCIONES_REGION}
        />
        <Select
          etiqueta="Estado de verificación"
          value={filtros.verificado ?? ""}
          onChange={(e) =>
            alCambiar({
              ...filtros,
              verificado: e.target.value as FiltrosJugadores["verificado"],
            })
          }
          opciones={OPCIONES_VERIFICADO}
        />
        <div className="flex items-end">
          <Button
            type="button"
            variante="ghost"
            disabled={!hayFiltros}
            onClick={() => alCambiar({ juego: "", region: "", verificado: "" })}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            Limpiar filtros
          </Button>
        </div>
      </div>
    </div>
  );
}
