import { useState } from "react";
import { Gavel } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useRevisarEvidencia } from "../../hooks/useEvidencias";
import { useCatalogoTorneos } from "../../hooks/useCatalogoTorneos";
import { useToast } from "../../context/ToastContext";
import type { Evidencia } from "../../types/api";

interface RevisarEvidenciaModalProps {
  evidencia: Evidencia | null;
  alCerrar: () => void;
}

const OPCIONES_DECISION = [
  { value: "APROBADA", label: "APROBADA — Evidencia válida" },
  { value: "RECHAZADA", label: "RECHAZADA — Evidencia inválida o alterada" },
];

export function RevisarEvidenciaModal({ evidencia, alCerrar }: RevisarEvidenciaModalProps) {
  const [decision, setDecision] = useState<"APROBADA" | "RECHAZADA">("APROBADA");
  const [motivo, setMotivo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState<string | undefined>();
  const revisar = useRevisarEvidencia();
  const { partidosPorId, equiposPorId } = useCatalogoTorneos();
  const { mostrarExito, mostrarError } = useToast();

  async function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    if (!evidencia) return;

    const texto = motivo.trim();
    if (decision === "RECHAZADA" && texto.length < 3) {
      setErrorMotivo("Rechazar una evidencia exige un motivo de al menos 3 caracteres.");
      return;
    }
    if (texto.length > 500) {
      setErrorMotivo("El motivo no puede superar los 500 caracteres.");
      return;
    }
    setErrorMotivo(undefined);

    try {
      await revisar.mutateAsync({
        evidenciaId: evidencia.id,
        estadoRevision: decision,
        motivo: texto,
      });
      mostrarExito(
        `Evidencia ${decision === "APROBADA" ? "aprobada" : "rechazada"}`,
        "Se registró el dictamen y se notificó a Express."
      );
      setMotivo("");
      alCerrar();
    } catch (error) {
      mostrarError(error, "Django");
    }
  }

  return (
    <Modal
      abierto={Boolean(evidencia)}
      alCerrar={alCerrar}
      titulo="Dictamen arbitral de evidencia"
      descripcion="Una vez emitida la revisión, la evidencia queda bloqueada y se notifica el evento a Express."
    >
      {evidencia && (
        <form onSubmit={(e) => void manejarEnvio(e)} className="space-y-4">
          <div className="space-y-1.5 rounded-md border border-border bg-surface px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Partido</span>
              <span className="font-medium text-foreground">
                {partidosPorId.get(evidencia.partidoId) ?? "Partido registrado"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Equipo</span>
              <span className="font-medium text-foreground">
                {equiposPorId.get(evidencia.equipoId) ?? "Equipo registrado"}
              </span>
            </div>
          </div>

          <Select
            etiqueta="Resolución"
            opciones={OPCIONES_DECISION}
            value={decision}
            onChange={(e) => setDecision(e.target.value as "APROBADA" | "RECHAZADA")}
          />

          <div className="space-y-1.5">
            <label htmlFor="motivo-revision" className="block text-xs font-medium text-muted">
              Motivo del dictamen {decision === "RECHAZADA" ? "(obligatorio)" : "(opcional)"}
            </label>
            <textarea
              id="motivo-revision"
              rows={3}
              maxLength={500}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Describí la verificación realizada sobre la captura..."
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            {errorMotivo && (
              <p className="text-xs text-danger" role="alert">
                {errorMotivo}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variante="ghost" onClick={alCerrar}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variante={decision === "RECHAZADA" ? "danger" : "primary"}
              cargando={revisar.isPending}
            >
              <Gavel className="h-4 w-4" strokeWidth={1.5} />
              Confirmar dictamen
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
