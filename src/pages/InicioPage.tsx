import { Link } from "react-router-dom";
import { Activity, ArrowRight, RefreshCw, ShieldCheck, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useHealth } from "../hooks/useHealth";
import { formatearMs } from "../lib/formatters";
import { ETIQUETA_ROL } from "../lib/roles";
import { Badge, ServiceBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { CopyableId } from "../components/ui/CopyableId";
import { Skeleton } from "../components/ui/Skeleton";

export function InicioPage() {
  const { usuario } = useAuth();
  const { data: servicios, isLoading, isFetching, refetch } = useHealth();

  return (
    <div className="animate-page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Gestor de Torneos Esports
          </h1>
          <p className="mt-1 text-sm text-muted">
            Panel unificado conectado a Express (torneos, llaves y partidos) y Django
            (identidad, Anticheat, evidencias y eventos).
          </p>
        </div>
        <Link to="/torneos">
          <Button
            variante="primary"
            icono={<Trophy className="h-4 w-4" strokeWidth={1.5} />}
          >
            Ver torneos
          </Button>
        </Link>
      </header>

      <Card
        titulo="Estado de microservicios"
        descripcion="Verificación en tiempo real cada 10 segundos."
        acciones={
          <Button
            variante="secondary"
            tamano="sm"
            cargando={isFetching}
            onClick={() => void refetch()}
            icono={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
          >
            Refrescar
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {isLoading
            ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)
            : (servicios ?? []).map((servicio) => (
                <div
                  key={servicio.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {servicio.nombre}
                    </span>
                    <ServiceBadge origen={servicio.origen} />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div className="space-y-0.5 text-xs text-muted">
                      <p>
                        Latencia:{" "}
                        <span className="font-mono text-foreground">
                          {formatearMs(servicio.latenciaMs)}
                        </span>
                      </p>
                      {servicio.eventLoopLagMs !== undefined && (
                        <p>
                          Event loop lag:{" "}
                          <span className="font-mono text-foreground">
                            {formatearMs(servicio.eventLoopLagMs)}
                          </span>
                        </p>
                      )}
                    </div>
                    <Badge variante={servicio.ok ? "success" : "danger"}>
                      {servicio.ok ? "OK" : "Sin respuesta"}
                    </Badge>
                  </div>
                </div>
              ))}
        </div>
      </Card>

      <Card
        titulo="Sesión activa"
        descripcion="El menú lateral y las rutas se adaptan automáticamente a tu rol."
      >
        {usuario ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-success" strokeWidth={1.5} />
                <span className="text-sm font-medium text-foreground">
                  {usuario.nombre ?? usuario.email}
                </span>
                <Badge variante="accent">{ETIQUETA_ROL[usuario.rol]}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span>{usuario.email}</span>
                <span>·</span>
                <span>ID:</span>
                <CopyableId valor={usuario.id} />
              </div>
            </div>
            <Link to="/torneos">
              <Button
                variante="secondary"
                tamano="sm"
                icono={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Explorar plataforma
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-muted">
              <Activity className="h-4 w-4 text-accent" strokeWidth={1.5} />
              <span>
                Navegando como <strong className="text-foreground">Espectador</strong>.
                Iniciá sesión o usá el selector de roles demo en la barra superior.
              </span>
            </div>
            <Link to="/login">
              <Button variante="secondary" tamano="sm">
                Iniciar sesión
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
