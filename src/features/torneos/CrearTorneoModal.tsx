import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { useCrearTorneo } from "../../hooks/useTorneos";

const esquemaFormulario = z
  .object({
    nombre: z.string().trim().min(3, "Mínimo 3 caracteres").max(150, "Máximo 150 caracteres"),
    juego: z.string().trim().min(2, "Mínimo 2 caracteres").max(100, "Máximo 100 caracteres"),
    cupoMaximo: z.coerce.number().int().min(2, "Debe ser al menos 2"),
    tamanoEquipo: z.coerce.number().int().min(1, "Debe ser al menos 1"),
    semillaSorteo: z.string().trim().min(1, "Obligatoria").max(100, "Máximo 100 caracteres"),
    fechaCierreInscripcion: z.string().min(1, "Obligatoria"),
    inicioCheckin: z.string().min(1, "Obligatoria"),
    finCheckin: z.string().min(1, "Obligatoria"),
  })
  .refine(
    (d) => new Date(d.fechaCierreInscripcion) < new Date(d.inicioCheckin),
    { message: "Debe ser posterior al cierre de inscripción", path: ["inicioCheckin"] }
  )
  .refine(
    (d) => new Date(d.inicioCheckin) < new Date(d.finCheckin),
    { message: "Debe ser posterior al inicio de check-in", path: ["finCheckin"] }
  );

function formatearInputFecha(minutosDesdeAhora: number): string {
  const fecha = new Date(Date.now() + minutosDesdeAhora * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
}

interface CrearTorneoModalProps {
  abierto: boolean;
  alCerrar: () => void;
}

export function CrearTorneoModal({ abierto, alCerrar }: CrearTorneoModalProps) {
  const crearTorneo = useCrearTorneo();
  const { mostrarExito, mostrarError } = useToast();

  const [nombre, setNombre] = useState("");
  const [juego, setJuego] = useState("League of Legends");
  const [cupoMaximo, setCupoMaximo] = useState("16");
  const [tamanoEquipo, setTamanoEquipo] = useState("1");
  const [semillaSorteo, setSemillaSorteo] = useState(() => `semilla-${Date.now().toString(36)}`);
  const [fechaCierre, setFechaCierre] = useState(() => formatearInputFecha(24 * 60));
  const [inicioCheckin, setInicioCheckin] = useState(() => formatearInputFecha(25 * 60));
  const [finCheckin, setFinCheckin] = useState(() => formatearInputFecha(26 * 60));
  const [errores, setErrores] = useState<Record<string, string>>({});

  function aplicarDemoRapida() {
    setFechaCierre(formatearInputFecha(2));
    setInicioCheckin(formatearInputFecha(3));
    setFinCheckin(formatearInputFecha(5));
    setErrores({});
  }

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const validacion = esquemaFormulario.safeParse({
      nombre,
      juego,
      cupoMaximo,
      tamanoEquipo,
      semillaSorteo,
      fechaCierreInscripcion: fechaCierre,
      inicioCheckin,
      finCheckin,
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
    try {
      const creado = await crearTorneo.mutateAsync({
        ...validacion.data,
        fechaCierreInscripcion: new Date(validacion.data.fechaCierreInscripcion).toISOString(),
        inicioCheckin: new Date(validacion.data.inicioCheckin).toISOString(),
        finCheckin: new Date(validacion.data.finCheckin).toISOString(),
      });
      mostrarExito("Torneo creado", `${creado.nombre} está abierto para inscripciones.`);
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
      titulo="Crear torneo"
      descripcion="Formato Eliminación Simple con asignación determinista de byes."
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            etiqueta="Nombre del torneo"
            placeholder="Copa Primavera 2026"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            error={errores.nombre}
            required
          />
          <Input
            etiqueta="Juego"
            placeholder="Valorant"
            value={juego}
            onChange={(e) => setJuego(e.target.value)}
            error={errores.juego}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            etiqueta="Cupo máximo"
            type="number"
            min={2}
            value={cupoMaximo}
            onChange={(e) => setCupoMaximo(e.target.value)}
            error={errores.cupoMaximo}
            required
          />
          <Input
            etiqueta="Jugadores / equipo"
            type="number"
            min={1}
            value={tamanoEquipo}
            onChange={(e) => setTamanoEquipo(e.target.value)}
            error={errores.tamanoEquipo}
            required
          />
          <Input
            etiqueta="Semilla de sorteo"
            value={semillaSorteo}
            onChange={(e) => setSemillaSorteo(e.target.value)}
            error={errores.semillaSorteo}
            required
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted">Ventanas de inscripción y check-in</span>
            <button
              type="button"
              onClick={aplicarDemoRapida}
              className="text-xs font-medium text-accent hover:underline"
            >
              Demo rápida (+2 / +3 / +5 min)
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Input
              etiqueta="Cierre inscripción"
              type="datetime-local"
              value={fechaCierre}
              onChange={(e) => setFechaCierre(e.target.value)}
              error={errores.fechaCierreInscripcion}
              required
            />
            <Input
              etiqueta="Inicio check-in"
              type="datetime-local"
              value={inicioCheckin}
              onChange={(e) => setInicioCheckin(e.target.value)}
              error={errores.inicioCheckin}
              required
            />
            <Input
              etiqueta="Fin check-in"
              type="datetime-local"
              value={finCheckin}
              onChange={(e) => setFinCheckin(e.target.value)}
              error={errores.finCheckin}
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button type="submit" variante="primary" cargando={crearTorneo.isPending}>
            Crear torneo
          </Button>
        </div>
      </form>
    </Modal>
  );
}
