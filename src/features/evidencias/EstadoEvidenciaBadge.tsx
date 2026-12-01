import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import type { EstadoRevisionEvidencia } from "../../types/api";

interface EstadoEvidenciaBadgeProps {
  estado: EstadoRevisionEvidencia;
}

export function EstadoEvidenciaBadge({ estado }: EstadoEvidenciaBadgeProps) {
  if (estado === "APROBADA") {
    return (
      <Badge variante="success" icono={<CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />}>
        Aprobada
      </Badge>
    );
  }
  if (estado === "RECHAZADA") {
    return (
      <Badge variante="danger" icono={<XCircle className="h-3 w-3" strokeWidth={1.75} />}>
        Rechazada
      </Badge>
    );
  }
  return (
    <Badge variante="warning" icono={<Clock className="h-3 w-3" strokeWidth={1.75} />}>
      Pendiente
    </Badge>
  );
}
