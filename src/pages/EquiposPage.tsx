import { useState } from "react";
import { Flag, Plus, RefreshCw } from "lucide-react";
import { ServiceBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { CheckinModal } from "../features/equipos/CheckinModal";
import { CrearEquipoModal } from "../features/equipos/CrearEquipoModal";
import { EquiposLista } from "../features/equipos/EquiposLista";
import { InscribirEquipoModal } from "../features/equipos/InscribirEquipoModal";
import { ReportarResultadoModal } from "../features/partidos/ReportarResultadoModal";
import { useEquipos } from "../hooks/useEquipos";
import { useTorneos } from "../hooks/useTorneos";
import type { Equipo } from "../types/api";

export function EquiposPage() {
  const { data: equipos = [], isLoading, isError, refetch, isFetching } = useEquipos();
  const { data: torneos = [] } = useTorneos();

  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
  const [equipoParaInscribir, setEquipoParaInscribir] = useState<Equipo | null>(null);
  const [equipoParaCheckin, setEquipoParaCheckin] = useState<Equipo | null>(null);
  const [modalReporteAbierto, setModalReporteAbierto] = useState(false);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Equipos e Inscripciones
            </h1>
            <ServiceBadge origen="Express" />
          </div>
          <p className="text-sm text-muted">
            Creá equipos, inscribilos a torneos abiertos, confirmá check-in y reportá resultados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variante="ghost"
            onClick={() => void refetch()}
            cargando={isFetching}
            icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
          >
            Actualizar
          </Button>
          <Button
            variante="secondary"
            onClick={() => setModalReporteAbierto(true)}
            icono={<Flag className="h-4 w-4" strokeWidth={1.5} />}
          >
            Reportar resultado
          </Button>
          <Button
            variante="primary"
            onClick={() => setModalCrearAbierto(true)}
            icono={<Plus className="h-4 w-4" strokeWidth={1.5} />}
          >
            Nuevo equipo
          </Button>
        </div>
      </header>

      <EquiposLista
        equipos={equipos}
        cargando={isLoading}
        error={isError}
        alReintentar={() => void refetch()}
        alCrear={() => setModalCrearAbierto(true)}
        alInscribir={setEquipoParaInscribir}
        alCheckin={setEquipoParaCheckin}
      />

      <CrearEquipoModal
        abierto={modalCrearAbierto}
        alCerrar={() => setModalCrearAbierto(false)}
      />

      <InscribirEquipoModal
        equipo={equipoParaInscribir}
        torneos={torneos}
        alCerrar={() => setEquipoParaInscribir(null)}
      />

      <CheckinModal
        equipo={equipoParaCheckin}
        torneos={torneos}
        alCerrar={() => setEquipoParaCheckin(null)}
      />

      <ReportarResultadoModal
        abierto={modalReporteAbierto}
        alCerrar={() => setModalReporteAbierto(false)}
        equipos={equipos}
      />
    </div>
  );
}
