import { Trash2 } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { useEliminarEvidencia } from "../../hooks/useEvidencias";
import { useCatalogoTorneos } from "../../hooks/useCatalogoTorneos";
import { useToast } from "../../context/ToastContext";
import type { Evidencia } from "../../types/api";

interface EliminarEvidenciaModalProps {
  evidencia: Evidencia | null;
  alCerrar: () => void;
}

export function EliminarEvidenciaModal({ evidencia, alCerrar }: EliminarEvidenciaModalProps) {
  const eliminar = useEliminarEvidencia();
  const { partidosPorId, equiposPorId } = useCatalogoTorneos();
  const { mostrarExito, mostrarError } = useToast();

  async function manejarEliminar() {
    if (!evidencia) return;
    try {
      await eliminar.mutateAsync(evidencia.id);
      mostrarExito("Evidencia eliminada", "El registro y su archivo asociado fueron borrados.");
      alCerrar();
    } catch (error) {
      mostrarError(error, "Django");
    }
  }

  return (
    <Modal
      abierto={Boolean(evidencia)}
      alCerrar={alCerrar}
      titulo="Eliminar evidencia"
      descripcion="Esta acción es irreversible. Las evidencias aprobadas están protegidas y no se pueden eliminar."
    >
      {evidencia && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-foreground">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Partido</span>
              <span className="font-medium">
                {partidosPorId.get(evidencia.partidoId) ?? "Partido registrado"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Equipo</span>
              <span className="font-medium">
                {equiposPorId.get(evidencia.equipoId) ?? "Equipo registrado"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Estado actual</span>
              <span className="font-medium">{evidencia.estadoRevision}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variante="ghost" onClick={alCerrar}>
              Cancelar
            </Button>
            <Button
              type="button"
              variante="danger"
              cargando={eliminar.isPending}
              onClick={() => void manejarEliminar()}
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              Confirmar eliminación
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
