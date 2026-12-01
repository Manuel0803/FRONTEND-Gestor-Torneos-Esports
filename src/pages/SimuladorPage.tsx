import { ShieldAlert } from "lucide-react";
import { ServiceBadge } from "../components/ui/Badge";
import { SimuladorFailClosedPanel } from "../features/simulador/SimuladorFailClosedPanel";

export function SimuladorPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-accent" strokeWidth={1.5} />
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Consola Demo Fail-Closed
            </h1>
          </div>
          <p className="text-sm text-muted">
            Simulá fallas o timeouts en Django y verificá cómo Express bloquea inscripciones con HTTP 503.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ServiceBadge origen="Django" />
          <ServiceBadge origen="Express" />
        </div>
      </header>

      <SimuladorFailClosedPanel />
    </div>
  );
}
