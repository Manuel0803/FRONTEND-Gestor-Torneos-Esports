import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { useConfirmarCheckin } from "../../hooks/useEquipos";
import type { Equipo, Torneo } from "../../types/api";

const esquemaCheckin = z.object({
  torneoId: z.string().uuid("Seleccioná un torneo válido"),
});

interface CheckinModalProps {
  equipo: Equipo | null;
  torneos: Torneo[];
  alCerrar: () => void;
}

export function CheckinModal({ equipo, torneos, alCerrar }: CheckinModalProps) {
  const { mostrarExito, mostrarError } = useToast();
  const confirmarCheckin = useConfirmarCheckin();

  const torneosElegibles = torneos.filter(
    (t) => t.estado === "ABIERTO" || t.estado === "CHECKIN"
  );
  const [torneoId, setTorneoId] = useState("");
  const [errorTorneo, setErrorTorneo] = useState<string | undefined>();

  const torneoEfectivo = torneoId || torneosElegibles[0]?.id || "";

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    if (!equipo) return;

    const validacion = esquemaCheckin.safeParse({ torneoId: torneoEfectivo });
    if (!validacion.success) {
      setErrorTorneo(validacion.error.issues[0]?.message ?? "Torneo inválido");
      return;
    }

    setErrorTorneo(undefined);
    try {
      await confirmarCheckin.mutateAsync({
        torneoId: validacion.data.torneoId,
        equipoId: equipo.id,
      });
      mostrarExito(
        "Check-in confirmado",
        `La presencia de "${equipo.nombre}" fue registrada dentro de la ventana.`
      );
      alCerrar();
    } catch (err) {
      mostrarError(err, "Express");
    }
  }

  const opciones =
    torneosElegibles.length > 0
      ? torneosElegibles.map((t) => ({
          value: t.id,
          label: `${t.nombre} (${t.estado})`,
        }))
      : [{ value: "", label: "No hay torneos en ventana de inscripción o check-in" }];

  return (
    <Modal
      abierto={Boolean(equipo)}
      alCerrar={alCerrar}
      titulo={`Confirmar check-in · ${equipo?.nombre ?? ""}`}
      descripcion="Debe ejecutarse dentro de la ventana [inicioCheckin, finCheckin] del torneo."
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <Select
          etiqueta="Torneo"
          value={torneoEfectivo}
          onChange={(e) => setTorneoId(e.target.value)}
          opciones={opciones}
          error={errorTorneo}
          disabled={torneosElegibles.length === 0}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variante="primary"
            disabled={torneosElegibles.length === 0}
            cargando={confirmarCheckin.isPending}
          >
            Confirmar presencia
          </Button>
        </div>
      </form>
    </Modal>
  );
}
