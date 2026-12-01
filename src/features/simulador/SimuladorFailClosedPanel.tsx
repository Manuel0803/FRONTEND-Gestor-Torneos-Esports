import { useState, type FormEvent } from "react";
import { Play } from "lucide-react";
import { z } from "zod";
import { ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Select } from "../../components/ui/Input";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useEquipos } from "../../hooks/useEquipos";
import { useJugadores } from "../../hooks/useJugadores";
import {
  useActualizarSimulador,
  useEstadoSimulador,
  useProbarInscripcionFailClosed,
} from "../../hooks/useSimulador";
import { useTorneos } from "../../hooks/useTorneos";
import type { ModoSimulador, PruebaFailClosedRegistro } from "../../types/api";
import { LineaTiempoFailClosed } from "./LineaTiempoFailClosed";
import { SelectorModoSimulador } from "./SelectorModoSimulador";

const pruebaSchema = z.object({
  torneoId: z.string().min(1, "Seleccioná un torneo."),
  equipoId: z.string().trim().min(1, "Seleccioná un equipo."),
  jugadorId: z.string().trim().min(1, "Seleccioná un jugador."),
});

export function SimuladorFailClosedPanel() {
  const { usuario } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const esCapitan = usuario?.rol === "CAPITAN";
  const simuladorQuery = useEstadoSimulador();
  const actualizarSimulador = useActualizarSimulador();
  const probarInscripcion = useProbarInscripcionFailClosed();
  const torneosQuery = useTorneos();
  const equiposQuery = useEquipos(esCapitan);
  const jugadoresQuery = useJugadores({});

  const [torneoId, setTorneoId] = useState("");
  const [equipoId, setEquipoId] = useState("");
  const [jugadorId, setJugadorId] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [historial, setHistorial] = useState<PruebaFailClosedRegistro[]>([]);

  const torneos = torneosQuery.data ?? [];
  const torneoAbiertoPorDefecto = torneos.find((t) => t.estado === "ABIERTO") ?? torneos[0];
  const equipos = equiposQuery.data ?? [];
  const jugadores = jugadoresQuery.data?.jugadores ?? [];

  const torneoSeleccionado = torneoId || torneoAbiertoPorDefecto?.id || "";
  const equipoSeleccionado = equipoId || equipos[0]?.id || "";
  const jugadorSeleccionado = jugadorId || jugadores[0]?.id || "";

  const manejarCambioModo = (modo: ModoSimulador, latenciaMs?: number) => {
    actualizarSimulador.mutate(
      { modo, latenciaMs },
      {
        onSuccess: (nuevoEstado) => {
          mostrarExito(
            `Simulador en modo ${nuevoEstado.modo}`,
            nuevoEstado.latenciaMs > 0
              ? `Latencia configurada en ${nuevoEstado.latenciaMs} ms.`
              : "Sin latencia artificial."
          );
        },
        onError: (err) => mostrarError(err, "Django"),
      }
    );
  };

  const manejarPrueba = (e: FormEvent) => {
    e.preventDefault();
    const validacion = pruebaSchema.safeParse({
      torneoId: torneoSeleccionado,
      equipoId: equipoSeleccionado,
      jugadorId: jugadorSeleccionado,
    });

    if (!validacion.success) {
      const nuevosErrores: Record<string, string> = {};
      for (const issue of validacion.error.issues) {
        const campo = String(issue.path[0] ?? "");
        if (campo && !nuevosErrores[campo]) nuevosErrores[campo] = issue.message;
      }
      setErrores(nuevosErrores);
      return;
    }

    setErrores({});
    const torneoActual = torneos.find((t) => t.id === validacion.data.torneoId);

    probarInscripcion.mutate(
      {
        torneoId: validacion.data.torneoId,
        torneoNombre: torneoActual?.nombre ?? validacion.data.torneoId,
        equipoId: validacion.data.equipoId,
        jugadorIds: [validacion.data.jugadorId],
        modoSimulador: simuladorQuery.data?.modo ?? "normal",
      },
      {
        onSuccess: (registro) => {
          setHistorial((prev) => [registro, ...prev].slice(0, 20));
          if (registro.exito) {
            mostrarExito("Inscripción de prueba exitosa", registro.detalle);
          }
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <SelectorModoSimulador
        estado={simuladorQuery.data}
        cargando={simuladorQuery.isLoading}
        error={simuladorQuery.isError}
        actualizando={actualizarSimulador.isPending}
        soloLectura={!usuario || usuario.rol !== "ORGANIZADOR"}
        alReintentar={() => void simuladorQuery.refetch()}
        alCambiarModo={manejarCambioModo}
      />

      <Card
        titulo="Probar inscripción contra Express"
        descripcion="Dispara POST /torneos/:id/inscripciones para observar si Express acepta (201) o bloquea por Fail-Closed (503)."
        acciones={<ServiceBadge origen="Express" />}
      >
        {!esCapitan ? (
          <div className="rounded-md border border-border bg-surface p-4 text-xs text-muted">
            Express exige el rol <strong className="text-foreground">Capitán</strong> para inscribir
            equipos. Una vez que configures el modo arriba (por ejemplo{" "}
            <strong className="text-warning">Timeout</strong> o{" "}
            <strong className="text-danger">Error 500</strong>), cambiá a{" "}
            <strong className="text-foreground">Capitán</strong> desde{" "}
            <strong className="text-foreground">Demo roles</strong> arriba a la derecha para
            disparar la prueba desde esta misma pantalla.
          </div>
        ) : (
        <form onSubmit={manejarPrueba} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Select
              etiqueta="Torneo"
              value={torneoSeleccionado}
              onChange={(e) => setTorneoId(e.target.value)}
              error={errores.torneoId}
              opciones={
                torneos.length > 0
                  ? torneos.map((t) => ({
                      value: t.id,
                      label: `${t.nombre} (${t.estado})`,
                    }))
                  : [{ value: "", label: "No hay torneos disponibles" }]
              }
            />

            <Select
              etiqueta="Equipo"
              value={equipoSeleccionado}
              onChange={(e) => setEquipoId(e.target.value)}
              error={errores.equipoId}
              opciones={
                equipos.length > 0
                  ? equipos.map((eq) => ({ value: eq.id, label: eq.nombre }))
                  : [{ value: "", label: "Sin equipos (creá uno como Capitán)" }]
              }
            />

            <Select
              etiqueta="Jugador a verificar"
              value={jugadorSeleccionado}
              onChange={(e) => setJugadorId(e.target.value)}
              error={errores.jugadorId}
              opciones={
                jugadores.length > 0
                  ? jugadores.map((j) => ({
                      value: j.id,
                      label: `${j.gamerTag} (${j.habilitado ? "Habilitado" : "Sancionado"})`,
                    }))
                  : [{ value: "", label: "Registrá un jugador en Django" }]
              }
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              cargando={probarInscripcion.isPending}
              disabled={!torneoSeleccionado || !equipoSeleccionado || !jugadorSeleccionado}
              icono={<Play className="h-4 w-4" strokeWidth={1.5} />}
            >
              Probar inscripción
            </Button>
          </div>
        </form>
        )}
      </Card>

      <LineaTiempoFailClosed
        registros={historial}
        alLimpiar={() => setHistorial([])}
      />
    </div>
  );
}
