import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useAnularPartido } from "../../hooks/usePartidos";
import { useToast } from "../../context/ToastContext";
import type { PartidoPublico, ResolucionAnulacion } from "../../types/api";

interface AnularPartidoModalProps {
  partido: PartidoPublico | null;
  alCerrar: () => void;
}

const OPCIONES_RESOLUCION = [
  { value: "REJUGAR", label: "REJUGAR — Reabrir partido y revertir rondas siguientes" },
  {
    value: "VICTORIA_ADMINISTRATIVA",
    label: "VICTORIA_ADMINISTRATIVA — Asignar ganador administrativo",
  },
];

export function AnularPartidoModal({ partido, alCerrar }: AnularPartidoModalProps) {
  const [resolucion, setResolucion] = useState<ResolucionAnulacion>("REJUGAR");
  const [ganadorId, setGanadorId] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errorForm, setErrorForm] = useState<string | undefined>();
  const anular = useAnularPartido();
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
    if (texto.length < 3 || texto.length > 500) {
      setErrorForm("El motivo debe tener entre 3 y 500 caracteres.");
      return;
    }
    if (resolucion === "VICTORIA_ADMINISTRATIVA" && !ganadorEfectivo) {
      setErrorForm("Seleccioná el equipo ganador administrativo.");
      return;
    }
    setErrorForm(undefined);

    try {
      const res = await anular.mutateAsync({
        partidoId: partido.id,
        resolucion,
        ganadorId: resolucion === "VICTORIA_ADMINISTRATIVA" ? ganadorEfectivo : undefined,
        motivo: texto,
      });
      mostrarExito(
        "Partido anulado",
        res.cascadaRevertida
          ? "Se revirtieron en cascada los partidos descendientes de la llave."
          : "Se aplicó la resolución arbitral sobre el partido."
      );
      setMotivo("");
      setGanadorId("");
      alCerrar();
    } catch (error) {
      mostrarError(error, "Express");
    }
  }

  return (
    <Modal
      abierto={Boolean(partido)}
      alCerrar={alCerrar}
      titulo="Anular partido en cascada"
      descripcion="Acción destructiva: puede revertir rondas posteriores en la llave del torneo."
    >
      {partido && (
        <form onSubmit={(e) => void manejarEnvio(e)} className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md border border-danger/35 bg-danger/10 p-3 text-xs text-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={1.75} />
            <div className="space-y-1">
              <p className="font-medium text-danger">Atención: efecto en cascada</p>
              <p className="text-muted">
                Si ya existían partidos posteriores con el ganador anterior, Express revertirá los
                cruces afectados automáticamente.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs">
            <span className="font-medium text-foreground">
              {partido.equipoANombre ?? "Por definir"} vs {partido.equipoBNombre ?? "Por definir"}
            </span>
            <span className="shrink-0 text-muted">
              Ronda {partido.ronda} · #{partido.posicionEnRonda}
            </span>
          </div>

          <Select
            etiqueta="Tipo de resolución"
            opciones={OPCIONES_RESOLUCION}
            value={resolucion}
            onChange={(e) => setResolucion(e.target.value as ResolucionAnulacion)}
          />

          {resolucion === "VICTORIA_ADMINISTRATIVA" && (
            <Select
              etiqueta="Ganador administrativo"
              opciones={opcionesGanador}
              value={ganadorEfectivo}
              onChange={(e) => setGanadorId(e.target.value)}
            />
          )}

          <div className="space-y-1.5">
            <label htmlFor="motivo-anulacion" className="block text-xs font-medium text-muted">
              Motivo de la anulación (3 a 500 caracteres)
            </label>
            <textarea
              id="motivo-anulacion"
              rows={3}
              maxLength={500}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Sanción anticheat detectada sobre un integrante durante el encuentro."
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
            <Button type="submit" variante="danger" cargando={anular.isPending}>
              Confirmar anulación
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
