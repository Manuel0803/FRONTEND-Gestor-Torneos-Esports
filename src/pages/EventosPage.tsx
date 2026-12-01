import { Radio } from "lucide-react";
import { ServiceBadge } from "../components/ui/Badge";
import { EventosEnVivoFeed } from "../features/simulador/EventosEnVivoFeed";

export function EventosPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-info" strokeWidth={1.5} />
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Eventos en Vivo
            </h1>
          </div>
          <p className="text-sm text-muted">
            Feed en tiempo real conectado al canal WebSocket de Django para sanciones Anticheat y revisión de evidencias.
          </p>
        </div>
        <ServiceBadge origen="Django" />
      </header>

      <EventosEnVivoFeed />
    </div>
  );
}
