import { useState } from "react";
import { Gavel } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useResolverDisputa } from "../../hooks/usePartidos";
import { useToast } from "../../context/ToastContext";
import type { PartidoPublico } from "../../types/api";

interface ResolverDisputaModalProps {
  partido: PartidoPublico | null;
  alCerrar: () => void;
}

export function ResolverDisputaModal({ partido, alCerrar }: ResolverDisputaModalProps) {
  const [ganadorId, setGanadorId] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errorForm, setErrorForm] = useState<string | undefined>();
  const resolver = useResolverDisputa();
  const { mostrarExito, mostrarError } = useToast();

  const opcionesGanador = partido
    ? [
        ...(partido.equipoAId
          ? [{ value: partido.equipoAId, label: partido.equipoANombre ?? partido.equipoAId }]
          : []),
        ...(partido.equipoBId
          ? [{ value: partido.equipoBId, label: partido.equipoBNombre ?? partido.equipoBId }]
          : []),
      ]
    : [];

  const ganadorEfectivo = ganadorId || opcionesGanador[0]?.value || "";

  async function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    if (!partido) return;

    const texto = motivo.trim();
    if (!ganadorEfectivo) {
      setErrorForm("Seleccioná el equipo ganador.");
      return;
    }
    if (texto.length < 3 || texto.length > 500) {
      setErrorForm("El motivo debe tener entre 3 y 500 caracteres.");
      return;
    }
    setErrorForm(undefined);

    try {
      await resolver.mutateAsync({
        partidoId: partido.id,
        ganadorId: ganadorEfectivo,
        motivo: texto,
      });
      mostrarExito(
        "Disputa resuelta",
        "El partido pasó a CONFIRMADO y avanzó al ganador en la llave."
      );
      setGanadorId("");
      setMotivo("");
      alCerrar();
    } catch (error) {
      mostrarError(error, "Express");
    }
  }

  return (
    <Modal
      abierto={Boolean(partido)}
      alCerrar={alCerrar}
      titulo="Resolver disputa arbitral"
      descripcion="Define el ganador definitivo del partido en disputa (con Idempotency-Key hacia Express)."
    >
      {partido && (
        <form onSubmit={(e) => void manejarEnvio(e)} className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs">
            <span className="font-medium text-foreground">
              {partido.equipoANombre ?? "Por definir"} vs {partido.equipoBNombre ?? "Por definir"}
            </span>
            <span className="shrink-0 text-muted">
              Ronda {partido.ronda} · #{partido.posicionEnRonda}
            </span>
          </div>

          <Select
            etiqueta="Equipo ganador"
            opciones={opcionesGanador}
            value={ganadorEfectivo}
            onChange={(e) => setGanadorId(e.target.value)}
          />

          <div className="space-y-1.5">
            <label htmlFor="motivo-disputa" className="block text-xs font-medium text-muted">
              Motivo arbitral (3 a 500 caracteres)
            </label>
            <textarea
              id="motivo-disputa"
              rows={3}
              maxLength={500}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Evidencia aprobada en Django confirma victoria del Equipo A."
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
            {errorForm && (
              <p className="text-xs text-danger" role="alert">
                {errorForm}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variante="ghost" onClick={alCerrar}>
              Cancelar
            </Button>
            <Button type="submit" cargando={resolver.isPending}>
              <Gavel className="h-4 w-4" strokeWidth={1.5} />
              Confirmar fallo
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
