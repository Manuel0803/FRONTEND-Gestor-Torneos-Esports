import { useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { CrearTorneoModal } from "../features/torneos/CrearTorneoModal";
import { TorneosLista } from "../features/torneos/TorneosLista";
import { useTorneos } from "../hooks/useTorneos";

export function TorneosPage() {
  const { usuario } = useAuth();
  const { data: torneos, isLoading, error, refetch, isFetching } = useTorneos();
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);

  const esOrganizador = usuario?.rol === "ORGANIZADOR";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Torneos y Llaves
          </h1>
          <p className="mt-1 text-sm text-muted">
            Listado público de torneos y acceso a sus llaves de eliminación simple.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variante="secondary"
            onClick={() => void refetch()}
            cargando={isFetching && !isLoading}
            icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
          >
            Actualizar
          </Button>
          {esOrganizador && (
            <Button
              variante="primary"
              onClick={() => setModalCrearAbierto(true)}
              icono={<Plus className="h-4 w-4" strokeWidth={1.5} />}
            >
              Crear torneo
            </Button>
          )}
        </div>
      </header>

      <TorneosLista
        torneos={torneos}
        cargando={isLoading}
        error={error}
        alReintentar={() => void refetch()}
        puedeCrear={esOrganizador}
        alAbrirCrear={() => setModalCrearAbierto(true)}
      />

      {esOrganizador && (
        <CrearTorneoModal
          abierto={modalCrearAbierto}
          alCerrar={() => setModalCrearAbierto(false)}
        />
      )}
    </div>
  );
}
