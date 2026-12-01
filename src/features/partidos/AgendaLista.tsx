import { Link } from "react-router-dom";
import { Calendar, ExternalLink, Flag, Swords } from "lucide-react";
import { ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { EstadoPartidoBadge } from "../torneos/EstadoTorneoBadge";
import { useCatalogoTorneos } from "../../hooks/useCatalogoTorneos";
import type { AgendaItem, Torneo } from "../../types/api";

interface AgendaListaProps {
  agenda: AgendaItem[];
  torneos: Torneo[];
  cargando: boolean;
  error: boolean;
  puedeReportar: boolean;
  alReintentar: () => void;
  alReportar: (item: AgendaItem) => void;
}

export function AgendaLista({
  agenda,
  torneos,
  cargando,
  error,
  puedeReportar,
  alReintentar,
  alReportar,
}: AgendaListaProps) {
  const { equiposPorId } = useCatalogoTorneos();

  if (cargando) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icono={<Calendar className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        titulo="No se pudo cargar tu agenda"
        descripcion="Verificá la conexión con Express e intentá nuevamente."
        accion={
          <Button variante="secondary" onClick={alReintentar}>
            Reintentar
          </Button>
        }
      />
    );
  }

  if (agenda.length === 0) {
    return (
      <EmptyState
        icono={<Calendar className="h-5 w-5 text-accent" strokeWidth={1.5} />}
        titulo="Sin partidos pendientes"
        descripcion="Cuando un equipo que integrás tenga partidos activos en una llave, aparecerán aquí."
        accion={
          <Link to="/torneos">
            <Button variante="secondary">Explorar torneos</Button>
          </Link>
        }
      />
    );
  }

  const mapaTorneos = new Map(torneos.map((t) => [t.id, t]));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {agenda.map((item) => {
        const torneo = mapaTorneos.get(item.torneoId);
        return (
          <Card
            key={item.partidoId}
            titulo={torneo?.nombre ?? "Torneo"}
            descripcion={`Ronda ${item.ronda} · Partido #${item.posicionEnRonda}${
              torneo ? ` · ${torneo.juego}` : ""
            }`}
            acciones={
              <div className="flex items-center gap-1.5">
                <EstadoPartidoBadge estado={item.estado} />
                <ServiceBadge origen="Express" />
              </div>
            }
          >
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 text-muted">
                <span>Tu equipo</span>
                <span className="font-medium text-foreground">
                  {equiposPorId.get(item.equipoId) ?? "Tu equipo"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-muted">
                <span className="inline-flex items-center gap-1">
                  <Swords className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Rival
                </span>
                {item.rivalEquipoId ? (
                  <span className="font-medium text-foreground">
                    {equiposPorId.get(item.rivalEquipoId) ?? "Rival asignado"}
                  </span>
                ) : (
                  <span className="italic text-faint">Por definir</span>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3">
                <Link to={`/torneos/${item.torneoId}`}>
                  <Button
                    variante="ghost"
                    icono={<ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />}
                  >
                    Ver llave
                  </Button>
                </Link>
                {puedeReportar && (
                  <Button
                    variante="secondary"
                    onClick={() => alReportar(item)}
                    icono={<Flag className="h-3.5 w-3.5" strokeWidth={1.5} />}
                  >
                    Reportar resultado
                  </Button>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
