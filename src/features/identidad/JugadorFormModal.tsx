import { useEffect, useState } from "react";
import { z } from "zod";
import { Modal } from "../../components/ui/Modal";
import { Input, Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useActualizarJugador, useCrearJugador } from "../../hooks/useJugadores";
import { useToast } from "../../context/ToastContext";
import type { Jugador } from "../../types/api";

const esquemaJugador = z.object({
  gamerTag: z.string().trim().min(2, "Mínimo 2 caracteres"),
  juego: z.string().trim().min(2, "Indicá el juego"),
  region: z.string().trim().min(2, "Indicá la región"),
  rango: z.string().trim().min(2, "Indicá el rango"),
  verificado: z.boolean(),
});

interface JugadorFormModalProps {
  abierto: boolean;
  alCerrar: () => void;
  jugador?: Jugador | null;
}

const OPCIONES_REGION = [
  { value: "LAS", label: "LAS" },
  { value: "LAN", label: "LAN" },
  { value: "BR", label: "BR" },
  { value: "NA", label: "NA" },
  { value: "EUW", label: "EUW" },
];

export function JugadorFormModal({ abierto, alCerrar, jugador }: JugadorFormModalProps) {
  const esEdicion = Boolean(jugador);
  const [gamerTag, setGamerTag] = useState("");
  const [juego, setJuego] = useState("Valorant");
  const [region, setRegion] = useState("LAS");
  const [rango, setRango] = useState("Diamante");
  const [verificado, setVerificado] = useState(true);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const crear = useCrearJugador();
  const actualizar = useActualizarJugador();
  const { mostrarExito, mostrarError } = useToast();

  useEffect(() => {
    if (!abierto) return;
    setGamerTag(jugador?.gamerTag ?? "");
    setJuego(jugador?.juego ?? "Valorant");
    setRegion(jugador?.region ?? "LAS");
    setRango(jugador?.rango ?? "Diamante");
    setVerificado(jugador?.verificado ?? true);
    setErrores({});
  }, [abierto, jugador]);

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resultado = esquemaJugador.safeParse({
      gamerTag,
      juego,
      region,
      rango,
      verificado,
    });

    if (!resultado.success) {
      const mapa: Record<string, string> = {};
      for (const issue of resultado.error.issues) {
        const clave = String(issue.path[0] ?? "form");
        if (!mapa[clave]) mapa[clave] = issue.message;
      }
      setErrores(mapa);
      return;
    }

    setErrores({});
    try {
      if (jugador) {
        await actualizar.mutateAsync({
          id: jugador.id,
          gamerTag: resultado.data.gamerTag,
          juego: resultado.data.juego,
          region: resultado.data.region,
          rango: resultado.data.rango,
          verificado: resultado.data.verificado,
        });
        mostrarExito("Jugador actualizado", `Se guardaron los cambios de ${resultado.data.gamerTag}.`);
      } else {
        await crear.mutateAsync({
          gamerTag: resultado.data.gamerTag,
          juego: resultado.data.juego,
          region: resultado.data.region,
          rango: resultado.data.rango,
          verificado: resultado.data.verificado,
        });
        mostrarExito("Jugador registrado", `${resultado.data.gamerTag} fue agregado al padrón oficial.`);
      }
      alCerrar();
    } catch (err) {
      mostrarError(err, "Django");
    }
  };

  const cargando = crear.isPending || actualizar.isPending;

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={esEdicion ? "Editar jugador" : "Registrar jugador en padrón"}
      descripcion={
        esEdicion
          ? "Actualizá los datos de identidad o el estado de verificación."
          : "Creá una cuenta oficial en Django. El UUID se genera automáticamente en el servidor."
      }
    >
      <form onSubmit={manejarSubmit} className="space-y-4">
        <Input
          etiqueta="GamerTag"
          placeholder="Ej: ProPlayer#LAS"
          value={gamerTag}
          onChange={(e) => setGamerTag(e.target.value)}
          error={errores.gamerTag}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            etiqueta="Juego"
            placeholder="Ej: Valorant, CS2, LoL"
            value={juego}
            onChange={(e) => setJuego(e.target.value)}
            error={errores.juego}
          />
          <Select
            etiqueta="Región"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            opciones={OPCIONES_REGION}
            error={errores.region}
          />
        </div>
        <Input
          etiqueta="Rango competitivo"
          placeholder="Ej: Inmortal, Global Elite"
          value={rango}
          onChange={(e) => setRango(e.target.value)}
          error={errores.rango}
        />
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={verificado}
            onChange={(e) => setVerificado(e.target.checked)}
            className="h-4 w-4 accent-[#7c7cff]"
          />
          <span>Cuenta verificada (habilitada para competir si no posee sanciones)</span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar} disabled={cargando}>
            Cancelar
          </Button>
          <Button type="submit" variante="primary" cargando={cargando}>
            {esEdicion ? "Guardar cambios" : "Registrar jugador"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
