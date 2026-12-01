import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { useCrearEquipo } from "../../hooks/useEquipos";

const esquemaEquipo = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Mínimo 3 caracteres")
    .max(50, "Máximo 50 caracteres"),
});

interface CrearEquipoModalProps {
  abierto: boolean;
  alCerrar: () => void;
}

export function CrearEquipoModal({ abierto, alCerrar }: CrearEquipoModalProps) {
  const { mostrarExito, mostrarError } = useToast();
  const crearEquipo = useCrearEquipo();
  const [nombre, setNombre] = useState("");
  const [errorNombre, setErrorNombre] = useState<string | undefined>();

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const resultado = esquemaEquipo.safeParse({ nombre });
    if (!resultado.success) {
      setErrorNombre(resultado.error.issues[0]?.message ?? "Nombre inválido");
      return;
    }

    setErrorNombre(undefined);
    try {
      const creado = await crearEquipo.mutateAsync({ nombre: resultado.data.nombre });
      mostrarExito("Equipo creado", `"${creado.nombre}" fue registrado con tu cuenta como capitán.`);
      setNombre("");
      alCerrar();
    } catch (err) {
      mostrarError(err, "Express");
    }
  }

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Crear equipo"
      descripcion="Se enviará con Idempotency-Key a Express asignándote como capitán."
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <Input
          etiqueta="Nombre del equipo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Team Aurora"
          ayuda="Entre 3 y 50 caracteres."
          error={errorNombre}
          autoFocus
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button type="submit" variante="primary" cargando={crearEquipo.isPending}>
            Crear equipo
          </Button>
        </div>
      </form>
    </Modal>
  );
}
