import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "../components/ui/Button";
import { ServiceBadge } from "../components/ui/Badge";
import { useJugadores } from "../hooks/useJugadores";
import { JugadoresFiltros } from "../features/identidad/JugadoresFiltros";
import { JugadoresLista } from "../features/identidad/JugadoresLista";
import { JugadorFormModal } from "../features/identidad/JugadorFormModal";
import { AplicarSancionModal } from "../features/identidad/AplicarSancionModal";
import { LevantarSancionesModal } from "../features/identidad/LevantarSancionesModal";
import type { FiltrosJugadores, Jugador } from "../types/api";

export function JugadoresPage() {
  const [filtros, setFiltros] = useState<FiltrosJugadores>({
    juego: "",
    region: "",
    verificado: "",
  });
  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [jugadorAEditar, setJugadorAEditar] = useState<Jugador | null>(null);
  const [jugadorASancionar, setJugadorASancionar] = useState<Jugador | null>(null);
  const [jugadorALevantar, setJugadorALevantar] = useState<Jugador | null>(null);

  const { data, isLoading, error, refetch } = useJugadores(filtros);
  const jugadores = data?.jugadores ?? [];
  const totalSancionados = jugadores.filter((j) => j.sancionesActivas.length > 0).length;
  const totalVerificados = jugadores.filter((j) => j.verificado).length;
  const hayFiltros = Boolean(filtros.juego || filtros.region || filtros.verificado);

  const abrirCrear = () => {
    setJugadorAEditar(null);
    setModalFormAbierto(true);
  };

  const abrirEditar = (jugador: Jugador) => {
    setJugadorAEditar(jugador);
    setModalFormAbierto(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Identidad y Anticheat
            </h1>
            <ServiceBadge origen="Django" />
          </div>
          <p className="text-sm text-muted">
            Padrón oficial de jugadores y sanciones Anticheat que validan las inscripciones en
            Express.
          </p>
        </div>
        <Button type="button" variante="primary" onClick={abrirCrear}>
          <UserPlus className="h-4 w-4" strokeWidth={1.5} />
          Nuevo jugador
        </Button>
      </div>

      {!isLoading && !error && (
        <div className="grid grid-cols-3 gap-3">
          <div className="glass rounded-lg px-4 py-3">
            <p className="text-xs text-muted">Total en vista</p>
            <p className="mt-1 text-xl font-semibold text-foreground">{jugadores.length}</p>
          </div>
          <div className="glass rounded-lg px-4 py-3">
            <p className="text-xs text-muted">Verificados</p>
            <p className="mt-1 text-xl font-semibold text-success">{totalVerificados}</p>
          </div>
          <div className="glass rounded-lg px-4 py-3">
            <p className="text-xs text-muted">Con sanción activa</p>
            <p className="mt-1 text-xl font-semibold text-danger">{totalSancionados}</p>
          </div>
        </div>
      )}

      <JugadoresFiltros filtros={filtros} alCambiar={setFiltros} />

      <JugadoresLista
        jugadores={jugadores}
        cargando={isLoading}
        error={error}
        hayFiltros={hayFiltros}
        alReintentar={() => void refetch()}
        alCrear={abrirCrear}
        alLimpiarFiltros={() => setFiltros({ juego: "", region: "", verificado: "" })}
        alEditar={abrirEditar}
        alSancionar={setJugadorASancionar}
        alLevantarSanciones={setJugadorALevantar}
      />

      <JugadorFormModal
        abierto={modalFormAbierto}
        alCerrar={() => setModalFormAbierto(false)}
        jugador={jugadorAEditar}
      />

      <AplicarSancionModal
        jugador={jugadorASancionar}
        alCerrar={() => setJugadorASancionar(null)}
      />

      <LevantarSancionesModal
        jugador={jugadorALevantar}
        alCerrar={() => setJugadorALevantar(null)}
      />
    </div>
  );
}
