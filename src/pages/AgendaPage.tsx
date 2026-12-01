import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { ServiceBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { AgendaLista } from "../features/partidos/AgendaLista";
import { ReportarResultadoModal } from "../features/partidos/ReportarResultadoModal";
import { useEquipos } from "../hooks/useEquipos";
import { useAgendaJugador } from "../hooks/usePartidos";
import { useTorneos } from "../hooks/useTorneos";
import type { AgendaItem } from "../types/api";

export function AgendaPage() {
  const { usuario } = useAuth();
  const esCapitan = usuario?.rol === "CAPITAN";

  const { data: agenda = [], isLoading, isError, refetch, isFetching } = useAgendaJugador();
  const { data: torneos = [] } = useTorneos();
  const { data: equipos = [] } = useEquipos(esCapitan);

  const [itemParaReportar, setItemParaReportar] = useState<AgendaItem | null>(null);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Mi Agenda
            </h1>
            <ServiceBadge origen="Express" />
          </div>
          <p className="text-sm text-muted">
            Próximos partidos pendientes o en juego en los que participás.
          </p>
        </div>

        <Button
          variante="secondary"
          onClick={() => void refetch()}
          cargando={isFetching}
          icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
        >
          Actualizar
        </Button>
      </header>

      <AgendaLista
        agenda={agenda}
        torneos={torneos}
        cargando={isLoading}
        error={isError}
        puedeReportar={esCapitan}
        alReintentar={() => void refetch()}
        alReportar={setItemParaReportar}
      />

      {esCapitan && (
        <ReportarResultadoModal
          abierto={Boolean(itemParaReportar)}
          alCerrar={() => setItemParaReportar(null)}
          equipos={equipos}
          partidoIdInicial={itemParaReportar?.partidoId}
          equipoIdInicial={itemParaReportar?.equipoId}
        />
      )}
    </div>
  );
}
