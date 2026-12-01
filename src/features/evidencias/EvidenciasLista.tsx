import { useState } from "react";
import { AlertCircle, FileImage, Upload } from "lucide-react";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { Button } from "../../components/ui/Button";
import { EvidenciasEstadisticas } from "./EvidenciasEstadisticas";
import { EvidenciasFiltros } from "./EvidenciasFiltros";
import { EvidenciaCard } from "./EvidenciaCard";
import { SubirEvidenciaModal } from "./SubirEvidenciaModal";
import { RevisarEvidenciaModal } from "./RevisarEvidenciaModal";
import { EliminarEvidenciaModal } from "./EliminarEvidenciaModal";
import { useEvidencias, useEvidenciasPorPartido } from "../../hooks/useEvidencias";
import { useCatalogoTorneos } from "../../hooks/useCatalogoTorneos";
import { useAuth } from "../../context/AuthContext";
import type { Evidencia, FiltrosEvidencias } from "../../types/api";

const PATRON_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function EvidenciasLista() {
  const { usuario } = useAuth();
  const puedeRevisar = usuario?.rol === "ARBITRO" || usuario?.rol === "ORGANIZADOR";
  const catalogo = useCatalogoTorneos();

  const [filtros, setFiltros] = useState<FiltrosEvidencias>({
    equipoId: "",
    estadoRevision: "",
  });
  const [partidoIdFiltro, setPartidoIdFiltro] = useState("");
  const [subirAbierto, setSubirAbierto] = useState(false);
  const [paraRevisar, setParaRevisar] = useState<Evidencia | null>(null);
  const [paraEliminar, setParaEliminar] = useState<Evidencia | null>(null);

  const partidoValido = PATRON_UUID.test(partidoIdFiltro.trim())
    ? partidoIdFiltro.trim()
    : undefined;

  const queryGeneral = useEvidencias(filtros);
  const queryPartido = useEvidenciasPorPartido(partidoValido);

  const usandoPartido = Boolean(partidoValido);
  const isLoading = usandoPartido ? queryPartido.isLoading : queryGeneral.isLoading;
  const isError = usandoPartido ? queryPartido.isError : queryGeneral.isError;
  const evidencias = usandoPartido
    ? (queryPartido.data?.resultados ?? [])
    : (queryGeneral.data?.resultados ?? []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Gestión de Evidencias
          </h1>
          <p className="mt-1 text-sm text-muted">
            Capturas multimedia con huella SHA-256, auditoría de integridad y dictamen arbitral.
          </p>
        </div>
        <Button onClick={() => setSubirAbierto(true)}>
          <Upload className="h-4 w-4" strokeWidth={1.5} />
          Subir evidencia
        </Button>
      </div>

      <EvidenciasEstadisticas habilitado={puedeRevisar} />

      <EvidenciasFiltros
        filtros={filtros}
        partidoIdFiltro={partidoIdFiltro}
        opcionesPartidos={catalogo.opcionesPartidos}
        opcionesEquipos={catalogo.opcionesEquipos}
        alCambiarFiltros={setFiltros}
        alCambiarPartidoId={setPartidoIdFiltro}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : isError ? (
        <EmptyState
          icono={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
          titulo="No se pudieron cargar las evidencias"
          descripcion="Verificá que el servicio Django esté disponible o revisá el formato de los UUID ingresados."
          accion={
            <Button
              variante="secondary"
              onClick={() => {
                void (usandoPartido ? queryPartido.refetch() : queryGeneral.refetch());
              }}
            >
              Reintentar
            </Button>
          }
        />
      ) : evidencias.length === 0 ? (
        <EmptyState
          icono={<FileImage className="h-5 w-5 text-muted" strokeWidth={1.5} />}
          titulo="Sin evidencias registradas"
          descripcion="Subí una captura de resultado o ajustá los filtros para consultar otras evidencias."
          accion={
            <Button variante="secondary" onClick={() => setSubirAbierto(true)}>
              Subir primera evidencia
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {evidencias.map((ev) => (
            <EvidenciaCard
              key={ev.id}
              evidencia={ev}
              nombrePartido={catalogo.partidosPorId.get(ev.partidoId)}
              nombreEquipo={catalogo.equiposPorId.get(ev.equipoId)}
              puedeRevisar={puedeRevisar}
              alRevisar={setParaRevisar}
              alEliminar={setParaEliminar}
            />
          ))}
        </div>
      )}

      <SubirEvidenciaModal
        abierto={subirAbierto}
        partidoIdInicial={partidoValido ?? ""}
        alCerrar={() => setSubirAbierto(false)}
      />
      <RevisarEvidenciaModal
        evidencia={paraRevisar}
        alCerrar={() => setParaRevisar(null)}
      />
      <EliminarEvidenciaModal
        evidencia={paraEliminar}
        alCerrar={() => setParaEliminar(null)}
      />
    </div>
  );
}
