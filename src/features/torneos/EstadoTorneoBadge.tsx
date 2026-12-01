import { AlertTriangle, CheckCircle2, Clock, Flag, Swords, XCircle } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import type { EstadoPartido, EstadoTorneo } from "../../types/api";

export function EstadoTorneoBadge({ estado }: { estado: EstadoTorneo }) {
  switch (estado) {
    case "ABIERTO":
      return (
        <Badge variante="warning" icono={<Clock className="h-3 w-3" strokeWidth={1.75} />}>
          Abierto
        </Badge>
      );
    case "CHECKIN":
      return (
        <Badge variante="info" icono={<Clock className="h-3 w-3" strokeWidth={1.75} />}>
          Check-in
        </Badge>
      );
    case "EN_CURSO":
      return (
        <Badge variante="accent" icono={<Swords className="h-3 w-3" strokeWidth={1.75} />}>
          En curso
        </Badge>
      );
    case "FINALIZADO":
      return (
        <Badge variante="success" icono={<CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}>
          Finalizado
        </Badge>
      );
    case "CANCELADO":
      return (
        <Badge variante="danger" icono={<XCircle className="h-3 w-3" strokeWidth={1.75} />}>
          Cancelado
        </Badge>
      );
    default:
      return <Badge variante="neutral">{estado}</Badge>;
  }
}

export function EstadoPartidoBadge({ estado, esBye }: { estado: EstadoPartido; esBye?: boolean }) {
  if (esBye || estado === "BYE") {
    return <Badge variante="neutral" punto={false}>Descanso</Badge>;
  }
  switch (estado) {
    case "CONFIRMADO":
      return (
        <Badge variante="success" icono={<CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}>
          Confirmado
        </Badge>
      );
    case "EN_DISPUTA":
      return (
        <Badge variante="info" icono={<AlertTriangle className="h-3 w-3" strokeWidth={1.75} />}>
          En disputa
        </Badge>
      );
    case "EN_JUEGO":
      return (
        <Badge variante="accent" icono={<Swords className="h-3 w-3" strokeWidth={1.75} />}>
          En juego
        </Badge>
      );
    case "ANULADO":
      return (
        <Badge variante="danger" icono={<XCircle className="h-3 w-3" strokeWidth={1.75} />}>
          Anulado
        </Badge>
      );
    default:
      return (
        <Badge variante="warning" icono={<Flag className="h-3 w-3" strokeWidth={1.75} />}>
          {estado}
        </Badge>
      );
  }
}
