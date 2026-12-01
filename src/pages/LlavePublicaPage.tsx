import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ChevronRight, GitBranch, RefreshCw, Users } from "lucide-react";
import { ServiceBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { SkeletonCard } from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EstadoTorneoBadge } from "../features/torneos/EstadoTorneoBadge";
import { LlaveBracket } from "../features/torneos/LlaveBracket";
import { useArmarLlave, useLlavePublica } from "../hooks/useTorneos";

export function LlavePublicaPage() {
  const { id } = useParams<{ id: string }>();
  const { usuario } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const { data, isLoading, error, refetch, isFetching } = useLlavePublica(id);
  const armarLlave = useArmarLlave();
  const [confirmarArmado, setConfirmarArmado] = useState(false);

  const esOrganizador = usuario?.rol === "ORGANIZADOR";
  const puedeArmarLlave =
    esOrganizador && data && data.partidos.length === 0 && data.torneo.estado !== "FINALIZADO";

  async function ejecutarArmarLlave() {
    if (!id) return;
    try {
      const res = await armarLlave.mutateAsync(id);
      mostrarExito(
        "Llave generada",
        `Se generaron ${res.totalPartidos} partidos y se cerró el check-in.`
      );
      setConfirmarArmado(false);
    } catch (err) {
      mostrarError(err, "Express");
    }
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs text-muted">
        <Link to="/torneos" className="transition-colors hover:text-foreground">
          Torneos
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-faint" strokeWidth={1.5} />
        <span className="truncate text-foreground">{data?.torneo.nombre ?? "Detalle de llave"}</span>
      </nav>

      {isLoading ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error || !data ? (
        <EmptyState
          icono={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
          titulo="No se pudo cargar la llave pública"
          descripcion="Verificá que el identificador del torneo sea válido y que Express esté disponible."
          accion={
            <Button variante="secondary" onClick={() => void refetch()} icono={<RefreshCw className="h-4 w-4" />}>
              Reintentar
            </Button>
          }
        />
      ) : (
        <>
          <header className="glass flex flex-wrap items-start justify-between gap-4 rounded-lg p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <EstadoTorneoBadge estado={data.torneo.estado} />
                <ServiceBadge origen="Express" />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {data.torneo.nombre}
              </h1>
              <p className="flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>{data.torneo.juego}</span>
                <span>·</span>
                <span>{data.torneo.formato}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {data.torneo.inscriptosActuales}/{data.torneo.cupoMaximo} equipos
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variante="secondary"
                onClick={() => void refetch()}
                cargando={isFetching}
                icono={<RefreshCw className="h-4 w-4" strokeWidth={1.5} />}
              >
                Actualizar
              </Button>
              {puedeArmarLlave && (
                <Button
                  variante="primary"
                  onClick={() => setConfirmarArmado(true)}
                  icono={<GitBranch className="h-4 w-4" strokeWidth={1.5} />}
                >
                  Cerrar check-in y armar llave
                </Button>
              )}
            </div>
          </header>

          <LlaveBracket partidos={data.partidos} participantes={data.participantes} />

          <Modal
            abierto={confirmarArmado}
            alCerrar={() => setConfirmarArmado(false)}
            titulo="Confirmar cierre de check-in"
            descripcion="Los equipos sin check-in pasarán a ELIMINADO_WO y se generará la llave determinista con byes."
          >
            <div className="flex justify-end gap-2 pt-2">
              <Button variante="ghost" onClick={() => setConfirmarArmado(false)}>
                Cancelar
              </Button>
              <Button
                variante="primary"
                cargando={armarLlave.isPending}
                onClick={() => void ejecutarArmarLlave()}
              >
                Confirmar y armar llave
              </Button>
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}
