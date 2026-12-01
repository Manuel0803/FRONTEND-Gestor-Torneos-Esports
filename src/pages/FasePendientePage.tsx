import { Layers } from "lucide-react";
import { EmptyState } from "../components/ui/EmptyState";

interface FasePendientePageProps {
  titulo: string;
  fase: string;
}

export function FasePendientePage({ titulo, fase }: FasePendientePageProps) {
  return (
    <div className="animate-page py-8">
      <EmptyState
        icono={<Layers className="h-5 w-5" strokeWidth={1.5} />}
        titulo={titulo}
        descripcion={`Esta vista se implementará en la ${fase} del plan de desarrollo.`}
      />
    </div>
  );
}
