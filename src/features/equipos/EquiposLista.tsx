import { CheckCircle2, ClipboardList, Plus, Shield } from "lucide-react";
import { ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import type { Equipo } from "../../types/api";

interface EquiposListaProps {
  equipos: Equipo[];
  cargando: boolean;
  error: boolean;
  alReintentar: () => void;
  alCrear: () => void;
  alInscribir: (equipo: Equipo) => void;
  alCheckin: (equipo: Equipo) => void;
}

export function EquiposLista({
  equipos,
  cargando,
  error,
  alReintentar,
  alCrear,
  alInscribir,
  alCheckin,
}: EquiposListaProps) {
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
        icono={<Shield className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        titulo="No se pudieron cargar tus equipos"
        descripcion="Verificá que la API de Express esté activa y que tu sesión siga vigente."
        accion={
          <Button variante="secondary" onClick={alReintentar}>
            Reintentar
          </Button>
        }
      />
    );
  }

  if (equipos.length === 0) {
    return (
      <EmptyState
        icono={<Shield className="h-5 w-5 text-accent" strokeWidth={1.5} />}
        titulo="Todavía no creaste equipos"
        descripcion="Creá tu primer equipo para inscribirlo en torneos abiertos y confirmar check-in."
        accion={
          <Button
            variante="primary"
            onClick={alCrear}
            icono={<Plus className="h-4 w-4" strokeWidth={1.5} />}
          >
            Crear equipo
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {equipos.map((equipo) => (
        <Card
          key={equipo.id}
          titulo={equipo.nombre}
          acciones={<ServiceBadge origen="Express" />}
        >
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              variante="secondary"
              onClick={() => alInscribir(equipo)}
              icono={<ClipboardList className="h-4 w-4" strokeWidth={1.5} />}
            >
              Inscribir a torneo
            </Button>
            <Button
              variante="ghost"
              onClick={() => alCheckin(equipo)}
              icono={<CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />}
            >
              Check-in
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
