import { CheckCircle2, Pencil, ShieldAlert, ShieldCheck, ShieldOff, XCircle } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { formatearFecha } from "../../lib/formatters";
import type { Jugador } from "../../types/api";

interface JugadorCardProps {
  jugador: Jugador;
  alEditar: (jugador: Jugador) => void;
  alSancionar: (jugador: Jugador) => void;
  alLevantarSanciones: (jugador: Jugador) => void;
}

export function JugadorCard({
  jugador,
  alEditar,
  alSancionar,
  alLevantarSanciones,
}: JugadorCardProps) {
  const tieneSanciones = jugador.sancionesActivas.length > 0;

  return (
    <Card
      titulo={jugador.gamerTag}
      descripcion={`${jugador.juego} · ${jugador.region} · ${jugador.rango}`}
      acciones={<ServiceBadge origen="Django" />}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {jugador.verificado ? (
            <Badge
              variante="success"
              icono={<CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}
            >
              Verificado
            </Badge>
          ) : (
            <Badge variante="warning" icono={<XCircle className="h-3 w-3" strokeWidth={1.75} />}>
              Sin verificar
            </Badge>
          )}
          {tieneSanciones ? (
            <Badge
              variante="danger"
              icono={<ShieldAlert className="h-3 w-3" strokeWidth={1.75} />}
            >
              Sancionado ({jugador.sancionesActivas.length})
            </Badge>
          ) : jugador.habilitado ? (
            <Badge
              variante="info"
              icono={<ShieldCheck className="h-3 w-3" strokeWidth={1.75} />}
            >
              Habilitado
            </Badge>
          ) : null}
        </div>

        {tieneSanciones && (
          <div className="space-y-1.5 rounded-md border border-danger/25 bg-danger/10 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-danger">
              Sanciones Anticheat activas
            </p>
            <ul className="space-y-1">
              {jugador.sancionesActivas.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-2 text-xs">
                  <span className="text-foreground">{s.motivo}</span>
                  <span className="shrink-0 font-mono text-[11px] text-danger">{s.severidad}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <span className="text-[11px] text-faint">Alta: {formatearFecha(jugador.creadoEn)}</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variante="secondary"
              tamano="sm"
              onClick={() => alEditar(jugador)}
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
              Editar
            </Button>
            {tieneSanciones ? (
              <Button
                type="button"
                variante="secondary"
                tamano="sm"
                onClick={() => alLevantarSanciones(jugador)}
              >
                <ShieldOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                Levantar
              </Button>
            ) : (
              <Button
                type="button"
                variante="danger"
                tamano="sm"
                onClick={() => alSancionar(jugador)}
              >
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.5} />
                Sancionar
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
