import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, RefreshCw, Search, Trophy, Users } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ServiceBadge } from "../../components/ui/Badge";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatearFecha } from "../../lib/formatters";
import type { Torneo } from "../../types/api";
import { EstadoTorneoBadge } from "./EstadoTorneoBadge";

interface TorneosListaProps {
  torneos: Torneo[] | undefined;
  cargando: boolean;
  error: unknown;
  alReintentar: () => void;
  puedeCrear: boolean;
  alAbrirCrear: () => void;
}

export function TorneosLista({
  torneos,
  cargando,
  error,
  alReintentar,
  puedeCrear,
  alAbrirCrear,
}: TorneosListaProps) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const filtrados = useMemo(() => {
    if (!torneos) return [];
    const termino = busqueda.trim().toLowerCase();
    return torneos.filter((t) => {
      const coincideEstado = filtroEstado === "TODOS" || t.estado === filtroEstado;
      const coincideTexto =
        !termino ||
        t.nombre.toLowerCase().includes(termino) ||
        t.juego.toLowerCase().includes(termino);
      return coincideEstado && coincideTexto;
    });
  }, [torneos, busqueda, filtroEstado]);

  if (cargando) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icono={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        titulo="No se pudieron cargar los torneos"
        descripcion="Verificá que el servicio Express esté en línea e intentá nuevamente."
        accion={
          <Button variante="secondary" onClick={alReintentar} icono={<RefreshCw className="h-4 w-4" />}>
            Reintentar
          </Button>
        }
      />
    );
  }

  if (!torneos || torneos.length === 0) {
    return (
      <EmptyState
        icono={<Trophy className="h-5 w-5" strokeWidth={1.5} />}
        titulo="Todavía no hay torneos"
        descripcion={
          puedeCrear
            ? "Creá el primer torneo para habilitar inscripciones, check-in y generación de llaves."
            : "Cuando un organizador publique un torneo aparecerá listado aquí."
        }
        accion={
          puedeCrear ? (
            <Button variante="primary" onClick={alAbrirCrear}>
              Crear primer torneo
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o juego..."
            aria-label="Buscar torneos"
            className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-faint focus:border-accent focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrar por estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="h-10 rounded-md border border-border bg-[#0f131f] px-3 text-xs text-foreground focus:border-accent focus:outline-none"
        >
          <option value="TODOS">Todos los estados</option>
          <option value="ABIERTO">Abierto</option>
          <option value="CHECKIN">Check-in</option>
          <option value="EN_CURSO">En curso</option>
          <option value="FINALIZADO">Finalizado</option>
        </select>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          icono={<Search className="h-5 w-5" strokeWidth={1.5} />}
          titulo="Sin coincidencias"
          descripcion="Probá con otro término de búsqueda o limpiá el filtro de estado."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((torneo) => {
            const porcentaje = Math.min(
              100,
              Math.round((torneo.inscriptosActuales / Math.max(1, torneo.cupoMaximo)) * 100)
            );
            return (
              <article
                key={torneo.id}
                className="glass flex flex-col justify-between rounded-lg p-5 transition-colors hover:border-border-strong"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <EstadoTorneoBadge estado={torneo.estado} />
                    <ServiceBadge origen="Express" />
                  </div>

                  <div>
                    <h3 className="truncate text-base font-semibold text-foreground" title={torneo.nombre}>
                      {torneo.nombre}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {torneo.juego} · {torneo.tamanoEquipo}v{torneo.tamanoEquipo}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Cupo
                      </span>
                      <span className="font-mono text-foreground">
                        {torneo.inscriptosActuales}/{torneo.cupoMaximo}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-strong">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-200"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>

                  {torneo.inicioCheckin && (
                    <p className="text-[11px] text-faint">
                      Check-in: {formatearFecha(torneo.inicioCheckin)}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end border-t border-border pt-3">
                  <Link
                    to={`/torneos/${torneo.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:brightness-125"
                  >
                    Ver llave
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
