import { useMemo } from "react";
import { CheckCircle2, Clock, GitBranch, Users } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import type { ParticipantePublico, PartidoPublico } from "../../types/api";
import { PartidoCard } from "./PartidoCard";

function nombreRonda(ronda: number, totalRondas: number): string {
  const restantes = totalRondas - ronda;
  if (restantes === 0) return "Final";
  if (restantes === 1) return "Semifinales";
  if (restantes === 2) return "Cuartos de final";
  return `Ronda ${ronda}`;
}

interface LlaveBracketProps {
  partidos: PartidoPublico[];
  participantes: ParticipantePublico[];
}

export function LlaveBracket({ partidos, participantes }: LlaveBracketProps) {
  const rondas = useMemo(() => {
    const mapa = new Map<number, PartidoPublico[]>();
    for (const partido of partidos) {
      const lista = mapa.get(partido.ronda) ?? [];
      lista.push(partido);
      mapa.set(partido.ronda, lista);
    }
    return Array.from(mapa.entries())
      .sort(([a], [b]) => a - b)
      .map(([ronda, lista]) => ({
        ronda,
        partidos: [...lista].sort((a, b) => a.posicionEnRonda - b.posicionEnRonda),
      }));
  }, [partidos]);

  const totalRondas = rondas.length > 0 ? rondas[rondas.length - 1].ronda : 0;

  return (
    <div className="space-y-6">
      {rondas.length === 0 ? (
        <EmptyState
          icono={<GitBranch className="h-5 w-5" strokeWidth={1.5} />}
          titulo="Llave aún no generada"
          descripcion="El organizador debe cerrar el check-in para armar las rondas y asignar descansos (byes)."
        />
      ) : (
        <Card
          titulo="Llave de Eliminación Simple"
          descripcion={`${partidos.length} partidos distribuidos en ${rondas.length} rondas. Deslizá horizontalmente para recorrer el cuadro.`}
        >
          <div className="overflow-x-auto pb-2">
            <div className="flex min-w-max items-start gap-6">
              {rondas.map(({ ronda, partidos: partidosRonda }) => (
                <div key={ronda} className="flex flex-col gap-3">
                  <header className="flex items-center justify-between border-b border-border pb-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {nombreRonda(ronda, totalRondas)}
                    </h3>
                    <span className="font-mono text-[11px] text-faint">{partidosRonda.length}</span>
                  </header>
                  <div className="flex flex-col gap-3">
                    {partidosRonda.map((partido) => (
                      <PartidoCard key={partido.id} partido={partido} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <Card
        titulo="Participantes públicos"
        descripcion="Vista filtrada sin correos, credenciales ni datos sensibles de jugadores."
      >
        {participantes.length === 0 ? (
          <div className="flex items-center gap-2 py-4 text-xs text-muted">
            <Users className="h-4 w-4 text-faint" strokeWidth={1.5} />
            Aún no hay equipos inscriptos en este torneo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-faint">
                  <th className="py-2.5 pr-4">#</th>
                  <th className="py-2.5 pr-4">Equipo</th>
                  <th className="py-2.5 pr-4">Check-in</th>
                  <th className="py-2.5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {participantes.map((p) => (
                  <tr key={p.equipoId} className="transition-colors hover:bg-surface-hover">
                    <td className="py-2.5 pr-4 font-mono text-faint">{p.ordenInscripcion}</td>
                    <td className="py-2.5 pr-4 font-medium text-foreground">{p.nombre}</td>
                    <td className="py-2.5 pr-4">
                      {p.checkinConfirmado ? (
                        <Badge
                          variante="success"
                          icono={<CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}
                        >
                          Confirmado
                        </Badge>
                      ) : (
                        <Badge
                          variante="warning"
                          icono={<Clock className="h-3 w-3" strokeWidth={1.75} />}
                        >
                          Pendiente
                        </Badge>
                      )}
                    </td>
                    <td className="py-2.5">
                      <Badge variante={p.estadoInscripcion === "ELIMINADO_WO" ? "danger" : "neutral"}>
                        {p.estadoInscripcion}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
