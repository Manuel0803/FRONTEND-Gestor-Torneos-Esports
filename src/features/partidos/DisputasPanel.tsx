import { useState } from "react";
import { AlertCircle, Ban, FileImage, Gavel, Scale } from "lucide-react";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { ResolverDisputaModal } from "./ResolverDisputaModal";
import { AnularPartidoModal } from "./AnularPartidoModal";
import { EvidenciasPartidoModal } from "./EvidenciasPartidoModal";
import { useLlavePublica, useTorneos } from "../../hooks/useTorneos";
import type { PartidoPublico } from "../../types/api";

export function DisputasPanel() {
  const { data: torneos, isLoading: cargandoTorneos, isError: errorTorneos } = useTorneos();
  const [torneoSeleccionado, setTorneoSeleccionado] = useState("");
  const [soloDisputas, setSoloDisputas] = useState(false);
  const [paraResolver, setParaResolver] = useState<PartidoPublico | null>(null);
  const [paraAnular, setParaAnular] = useState<PartidoPublico | null>(null);
  const [paraEvidencias, setParaEvidencias] = useState<PartidoPublico | null>(null);

  const torneoIdEfectivo = torneoSeleccionado || torneos?.[0]?.id || undefined;
  const {
    data: llave,
    isLoading: cargandoLlave,
    isError: errorLlave,
    refetch,
  } = useLlavePublica(torneoIdEfectivo);

  const partidos = (llave?.partidos ?? []).filter((p) => {
    if (p.esBye) return false;
    if (soloDisputas) return p.estado === "EN_DISPUTA";
    return true;
  });

  const opcionesTorneo = (torneos ?? []).map((t) => ({
    value: t.id,
    label: `${t.nombre} (${t.estado})`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Panel Arbitral y Disputas
          </h1>
          <p className="mt-1 text-sm text-muted">
            Resolvé partidos en disputa, inspeccioná evidencias en Django y ejecutá anulaciones en
            cascada en Express.
          </p>
        </div>
        <ServiceBadge origen="Express" />
      </div>

      <div className="glass flex flex-wrap items-end justify-between gap-4 rounded-lg p-4">
        <div className="min-w-[240px] flex-1">
          <Select
            etiqueta="Torneo a arbitrar"
            opciones={
              opcionesTorneo.length > 0
                ? opcionesTorneo
                : [{ value: "", label: "Sin torneos disponibles" }]
            }
            value={torneoIdEfectivo ?? ""}
            disabled={cargandoTorneos || opcionesTorneo.length === 0}
            onChange={(e) => setTorneoSeleccionado(e.target.value)}
          />
        </div>
        <Button
          variante={soloDisputas ? "primary" : "secondary"}
          onClick={() => setSoloDisputas((prev) => !prev)}
        >
          <Scale className="h-4 w-4" strokeWidth={1.5} />
          {soloDisputas ? "Mostrando solo EN_DISPUTA" : "Filtrar solo EN_DISPUTA"}
        </Button>
      </div>

      {cargandoTorneos || cargandoLlave ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : errorTorneos || errorLlave ? (
        <EmptyState
          icono={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
          titulo="No se pudo cargar la llave arbitral"
          descripcion="Verificá que la API Express esté activa y que el torneo tenga llave armada."
          accion={
            <Button variante="secondary" onClick={() => void refetch()}>
              Reintentar
            </Button>
          }
        />
      ) : partidos.length === 0 ? (
        <EmptyState
          icono={<Gavel className="h-5 w-5 text-muted" strokeWidth={1.5} />}
          titulo={soloDisputas ? "No hay partidos en disputa" : "Sin partidos en este torneo"}
          descripcion={
            soloDisputas
              ? "Podés desactivar el filtro para revisar todos los encuentros de la llave."
              : "Armá la llave del torneo o elegí otro torneo con encuentros generados."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {partidos.map((p) => {
            const enDisputa = p.estado === "EN_DISPUTA";
            const tieneEquipos = Boolean(p.equipoAId && p.equipoBId);
            return (
              <article
                key={p.id}
                className={`glass flex flex-col gap-3 rounded-lg p-4 ${
                  enDisputa ? "border-info/60" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    Ronda {p.ronda} · Cruce #{p.posicionEnRonda}
                  </span>
                  <Badge
                    variante={
                      enDisputa
                        ? "info"
                        : p.estado === "CONFIRMADO"
                          ? "success"
                          : p.estado === "ANULADO"
                            ? "danger"
                            : "warning"
                    }
                    punto
                  >
                    {p.estado}
                  </Badge>
                </div>

                <div className="space-y-1.5 rounded-md border border-border bg-surface p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-foreground">
                      {p.equipoANombre ?? "Por definir"}
                    </span>
                    {p.ganadorId && p.ganadorId === p.equipoAId && (
                      <Badge variante="success">Ganador</Badge>
                    )}
                  </div>
                  <div className="border-t border-border/60 pt-1.5 flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-foreground">
                      {p.equipoBNombre ?? "Por definir"}
                    </span>
                    {p.ganadorId && p.ganadorId === p.equipoBId && (
                      <Badge variante="success">Ganador</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button
                    variante="secondary"
                    tamano="sm"
                    onClick={() => setParaEvidencias(p)}
                  >
                    <FileImage className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Evidencias
                  </Button>
                  {enDisputa && tieneEquipos && (
                    <Button tamano="sm" onClick={() => setParaResolver(p)}>
                      <Gavel className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Resolver disputa
                    </Button>
                  )}
                  {tieneEquipos && (
                    <Button
                      variante="danger"
                      tamano="sm"
                      onClick={() => setParaAnular(p)}
                    >
                      <Ban className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Anular
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ResolverDisputaModal
        partido={paraResolver}
        alCerrar={() => setParaResolver(null)}
      />
      <AnularPartidoModal
        partido={paraAnular}
        alCerrar={() => setParaAnular(null)}
      />
      <EvidenciasPartidoModal
        partido={paraEvidencias}
        alCerrar={() => setParaEvidencias(null)}
      />
    </div>
  );
}
