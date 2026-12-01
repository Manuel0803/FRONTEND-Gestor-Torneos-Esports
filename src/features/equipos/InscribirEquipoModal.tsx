import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { useInscribirEquipo } from "../../hooks/useEquipos";
import { useJugadores } from "../../hooks/useJugadores";
import type { Equipo, Torneo } from "../../types/api";

const esquemaInscripcion = z.object({
  torneoId: z.string().uuid("Seleccioná un torneo válido"),
  jugadorIds: z
    .array(z.string().trim().min(1, "Seleccioná un jugador válido"))
    .min(1, "Seleccioná al menos un jugador"),
});

interface InscribirEquipoModalProps {
  equipo: Equipo | null;
  torneos: Torneo[];
  alCerrar: () => void;
}

export function InscribirEquipoModal({
  equipo,
  torneos,
  alCerrar,
}: InscribirEquipoModalProps) {
  const { usuario } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const inscribir = useInscribirEquipo();
  const jugadoresQuery = useJugadores({});

  const torneosDisponibles = torneos.filter((t) => t.estado === "ABIERTO");
  const jugadoresPadron = jugadoresQuery.data?.jugadores ?? [];

  const [torneoId, setTorneoId] = useState("");
  const [jugadores, setJugadores] = useState<string[]>([""]);
  const [modoManual, setModoManual] = useState(false);
  const [errores, setErrores] = useState<{ torneoId?: string; jugadorIds?: string }>({});

  const torneoEfectivo = torneoId || torneosDisponibles[0]?.id || "";
  const torneoSeleccionado = torneosDisponibles.find((t) => t.id === torneoEfectivo);
  const usarSelector = !modoManual && jugadoresPadron.length > 0;

  function actualizarJugador(indice: number, valor: string) {
    setJugadores((prev) => prev.map((item, idx) => (idx === indice ? valor : item)));
  }

  function agregarJugador() {
    setJugadores((prev) => [...prev, ""]);
  }

  function quitarJugador(indice: number) {
    setJugadores((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== indice) : prev));
  }

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    if (!equipo) return;

    const limpios = jugadores.map((j) => j.trim()).filter(Boolean);
    const validacion = esquemaInscripcion.safeParse({
      torneoId: torneoEfectivo,
      jugadorIds: limpios,
    });

    if (!validacion.success) {
      const mapa: { torneoId?: string; jugadorIds?: string } = {};
      for (const issue of validacion.error.issues) {
        const clave = issue.path[0];
        if (clave === "torneoId") mapa.torneoId = issue.message;
        if (clave === "jugadorIds") mapa.jugadorIds = issue.message;
      }
      setErrores(mapa);
      return;
    }

    setErrores({});
    try {
      const res = await inscribir.mutateAsync({
        torneoId: validacion.data.torneoId,
        equipoId: equipo.id,
        jugadorIds: validacion.data.jugadorIds,
      });
      mostrarExito(
        "Inscripción confirmada",
        `${equipo.nombre} quedó inscripto (orden #${res.ordenInscripcion}).`
      );
      alCerrar();
    } catch (err) {
      mostrarError(err, "Express");
    }
  }

  const opcionesTorneo =
    torneosDisponibles.length > 0
      ? torneosDisponibles.map((t) => ({
          value: t.id,
          label: `${t.nombre} (${t.inscriptosActuales}/${t.cupoMaximo} · ${t.tamanoEquipo}v${t.tamanoEquipo})`,
        }))
      : [{ value: "", label: "No hay torneos en estado ABIERTO" }];

  const opcionesJugadores = [
    { value: "", label: "Seleccionar jugador..." },
    ...(usuario
      ? [
          {
            value: usuario.id,
            label: `Mi cuenta (${usuario.email}) · Express`,
          },
        ]
      : []),
    ...jugadoresPadron.map((j) => ({
      value: j.id,
      label: `${j.gamerTag} · ${j.juego} (${j.habilitado ? "Habilitado" : "Inhabilitado / Sancionado"})`,
    })),
  ];

  return (
    <Modal
      abierto={Boolean(equipo)}
      alCerrar={alCerrar}
      titulo={`Inscribir a ${equipo?.nombre ?? "equipo"}`}
      descripcion="Valida cupo en Express y gamerTag/sanciones en Django (Fail-Closed)."
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <Select
          etiqueta="Torneo abierto"
          value={torneoEfectivo}
          onChange={(e) => setTorneoId(e.target.value)}
          opciones={opcionesTorneo}
          error={errores.torneoId}
          disabled={torneosDisponibles.length === 0}
        />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted">
              Jugadores{" "}
              {torneoSeleccionado ? `(requiere ${torneoSeleccionado.tamanoEquipo})` : ""}
            </span>
            <div className="flex items-center gap-1.5">
              {jugadoresPadron.length > 0 && (
                <Button
                  type="button"
                  variante="ghost"
                  tamano="sm"
                  onClick={() => setModoManual((v) => !v)}
                >
                  {modoManual ? "Elegir del padrón" : "Ingresar UUID manual"}
                </Button>
              )}
              <Button
                type="button"
                variante="secondary"
                tamano="sm"
                onClick={agregarJugador}
                icono={<Plus className="h-3.5 w-3.5" strokeWidth={1.5} />}
              >
                Agregar
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {jugadores.map((valor, idx) => (
              <div key={idx} className="flex items-end gap-2">
                <div className="flex-1">
                  {usarSelector ? (
                    <Select
                      etiqueta={`Jugador #${idx + 1}`}
                      value={valor}
                      onChange={(e) => actualizarJugador(idx, e.target.value)}
                      opciones={opcionesJugadores}
                    />
                  ) : (
                    <Input
                      etiqueta={`Jugador #${idx + 1}`}
                      value={valor}
                      onChange={(e) => actualizarJugador(idx, e.target.value)}
                      placeholder="UUID del jugador"
                      className="font-mono text-xs"
                    />
                  )}
                </div>
                {jugadores.length > 1 && (
                  <Button
                    type="button"
                    variante="ghost"
                    className="h-10 w-10 px-0 text-muted hover:text-danger"
                    onClick={() => quitarJugador(idx)}
                    aria-label={`Quitar jugador ${idx + 1}`}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {errores.jugadorIds && <p className="text-xs text-danger">{errores.jugadorIds}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variante="primary"
            disabled={torneosDisponibles.length === 0}
            cargando={inscribir.isPending}
          >
            Confirmar inscripción
          </Button>
        </div>
      </form>
    </Modal>
  );
}
