import { useEffect, useState } from "react";
import { z } from "zod";
import { Modal } from "../../components/ui/Modal";
import { Input, Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useAplicarSancion } from "../../hooks/useJugadores";
import { useToast } from "../../context/ToastContext";
import type { Jugador, SeveridadSancion } from "../../types/api";

const esquemaSancion = z.object({
  motivo: z.string().trim().min(5, "Describí el motivo (mínimo 5 caracteres)"),
  severidad: z.enum(["BAJA", "MEDIA", "ALTA", "PERMANENTE"]),
});

const OPCIONES_SEVERIDAD: { value: SeveridadSancion; label: string }[] = [
  { value: "BAJA", label: "Baja" },
  { value: "MEDIA", label: "Media" },
  { value: "ALTA", label: "Alta" },
  { value: "PERMANENTE", label: "Permanente" },
];

interface AplicarSancionModalProps {
  jugador: Jugador | null;
  alCerrar: () => void;
}

export function AplicarSancionModal({ jugador, alCerrar }: AplicarSancionModalProps) {
  const [motivo, setMotivo] = useState("");
  const [severidad, setSeveridad] = useState<SeveridadSancion>("ALTA");
  const [errorMotivo, setErrorMotivo] = useState<string | undefined>();

  const aplicar = useAplicarSancion();
  const { mostrarExito, mostrarError } = useToast();

  useEffect(() => {
    if (jugador) {
      setMotivo("");
      setSeveridad("ALTA");
      setErrorMotivo(undefined);
    }
  }, [jugador]);

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jugador) return;

    const validacion = esquemaSancion.safeParse({ motivo, severidad });
    if (!validacion.success) {
      setErrorMotivo(validacion.error.issues[0]?.message);
      return;
    }

    setErrorMotivo(undefined);
    try {
      await aplicar.mutateAsync({
        jugadorId: jugador.id,
        motivo: validacion.data.motivo,
        severidad: validacion.data.severidad,
      });
      mostrarExito(
        "Sanción Anticheat aplicada",
        `${jugador.gamerTag} quedó inhabilitado para inscripciones en Express.`
      );
      alCerrar();
    } catch (err) {
      mostrarError(err, "Django");
    }
  };

  return (
    <Modal
      abierto={Boolean(jugador)}
      alCerrar={alCerrar}
      titulo="Aplicar sanción Anticheat"
      descripcion={
        jugador
          ? `Al sancionar a ${jugador.gamerTag}, Express bloqueará cualquier inscripción que lo incluya.`
          : undefined
      }
    >
      <form onSubmit={manejarSubmit} className="space-y-4">
        <Select
          etiqueta="Severidad"
          value={severidad}
          onChange={(e) => setSeveridad(e.target.value as SeveridadSancion)}
          opciones={OPCIONES_SEVERIDAD}
        />
        <Input
          etiqueta="Motivo de la sanción"
          placeholder="Ej: Detección de software de terceros en partida oficial"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          error={errorMotivo}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar} disabled={aplicar.isPending}>
            Cancelar
          </Button>
          <Button type="submit" variante="danger" cargando={aplicar.isPending}>
            Aplicar sanción
          </Button>
        </div>
      </form>
    </Modal>
  );
}
