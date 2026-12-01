import { AlertCircle, RefreshCw, Users } from "lucide-react";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { JugadorCard } from "./JugadorCard";
import type { ApiErrorNormalizado, Jugador } from "../../types/api";

interface JugadoresListaProps {
  jugadores: Jugador[];
  cargando: boolean;
  error: unknown;
  hayFiltros: boolean;
  alReintentar: () => void;
  alCrear: () => void;
  alLimpiarFiltros: () => void;
  alEditar: (jugador: Jugador) => void;
  alSancionar: (jugador: Jugador) => void;
  alLevantarSanciones: (jugador: Jugador) => void;
}

export function JugadoresLista({
  jugadores,
  cargando,
  error,
  hayFiltros,
  alReintentar,
  alCrear,
  alLimpiarFiltros,
  alEditar,
  alSancionar,
  alLevantarSanciones,
}: JugadoresListaProps) {
  if (cargando) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    const detalle =
      typeof error === "object" && error !== null && "detalle" in error
        ? (error as ApiErrorNormalizado).detalle
        : "No se pudo consultar el padrón de jugadores en Django (:8000).";
    return (
      <EmptyState
        icono={<AlertCircle className="h-5 w-5" strokeWidth={1.5} />}
        titulo="Error al consultar el servicio de identidad"
        descripcion={detalle}
        accion={
          <Button type="button" variante="secondary" onClick={alReintentar}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
            Reintentar
          </Button>
        }
      />
    );
  }

  if (jugadores.length === 0) {
    return (
      <EmptyState
        icono={<Users className="h-5 w-5" strokeWidth={1.5} />}
        titulo={hayFiltros ? "Sin resultados para los filtros" : "No hay jugadores registrados"}
        descripcion={
          hayFiltros
            ? "Probá ajustando o limpiando los filtros de juego, región o verificación."
            : "Registrá el primer jugador en el padrón oficial de Django para gestionar identidad y sanciones."
        }
        accion={
          hayFiltros ? (
            <Button type="button" variante="secondary" onClick={alLimpiarFiltros}>
              Limpiar filtros
            </Button>
          ) : (
            <Button type="button" variante="primary" onClick={alCrear}>
              Registrar jugador
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {jugadores.map((jugador) => (
        <JugadorCard
          key={jugador.id}
          jugador={jugador}
          alEditar={alEditar}
          alSancionar={alSancionar}
          alLevantarSanciones={alLevantarSanciones}
        />
      ))}
    </div>
  );
}
