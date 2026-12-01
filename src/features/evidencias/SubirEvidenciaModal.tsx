import { useState } from "react";
import { Upload } from "lucide-react";
import { z } from "zod";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useSubirEvidencia } from "../../hooks/useEvidencias";
import { useLlavePublica, useTorneos } from "../../hooks/useTorneos";
import { useToast } from "../../context/ToastContext";
import { formatearBytes } from "../../lib/formatters";

const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024;
const TIPOS_PERMITIDOS = ["image/png", "image/jpeg", "image/webp"];

const esquemaSubida = z.object({
  partidoId: z.string().uuid("Seleccioná un partido."),
  equipoId: z.string().uuid("Seleccioná un equipo."),
});

interface SubirEvidenciaModalProps {
  abierto: boolean;
  partidoIdInicial?: string;
  equipoIdInicial?: string;
  alCerrar: () => void;
}

export function SubirEvidenciaModal({
  abierto,
  partidoIdInicial = "",
  equipoIdInicial = "",
  alCerrar,
}: SubirEvidenciaModalProps) {
  const torneosQuery = useTorneos();
  const torneosConLlave = (torneosQuery.data ?? []).filter((t) => t.estado !== "ABIERTO");
  const torneosLista = torneosConLlave.length > 0 ? torneosConLlave : (torneosQuery.data ?? []);

  const [torneoId, setTorneoId] = useState("");
  const [partidoId, setPartidoId] = useState(partidoIdInicial);
  const [equipoId, setEquipoId] = useState(equipoIdInicial);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const subir = useSubirEvidencia();
  const { mostrarExito, mostrarError } = useToast();

  const torneoEfectivo = torneoId || torneosLista[0]?.id || "";
  const llaveQuery = useLlavePublica(torneoEfectivo || undefined);
  const partidosJugables = (llaveQuery.data?.partidos ?? []).filter(
    (p) => !p.esBye && (p.equipoAId || p.equipoBId)
  );

  const partidoEfectivo =
    partidoIdInicial ||
    (partidosJugables.some((p) => p.id === partidoId) ? partidoId : partidosJugables[0]?.id ?? "");

  const partidoActual = partidosJugables.find((p) => p.id === partidoEfectivo);

  const equiposDelPartido: { value: string; label: string }[] = [];
  if (partidoActual?.equipoAId) {
    equiposDelPartido.push({
      value: partidoActual.equipoAId,
      label: partidoActual.equipoANombre ?? "Equipo A",
    });
  }
  if (partidoActual?.equipoBId) {
    equiposDelPartido.push({
      value: partidoActual.equipoBId,
      label: partidoActual.equipoBNombre ?? "Equipo B",
    });
  }

  const equipoEfectivo =
    equipoIdInicial ||
    (equiposDelPartido.some((eq) => eq.value === equipoId)
      ? equipoId
      : equiposDelPartido[0]?.value ?? "");

  function manejarArchivo(file: File | null) {
    if (!file) {
      setArchivo(null);
      return;
    }
    if (!TIPOS_PERMITIDOS.includes(file.type)) {
      setErrores((prev) => ({
        ...prev,
        archivo: "Solo se admiten imágenes PNG, JPEG o WEBP.",
      }));
      setArchivo(null);
      return;
    }
    if (file.size > TAMANO_MAXIMO_BYTES) {
      setErrores((prev) => ({
        ...prev,
        archivo: "El archivo supera el límite máximo de 5 MB.",
      }));
      setArchivo(null);
      return;
    }
    setErrores((prev) => {
      const copia = { ...prev };
      delete copia.archivo;
      return copia;
    });
    setArchivo(file);
  }

  async function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    const validacion = esquemaSubida.safeParse({
      partidoId: partidoEfectivo,
      equipoId: equipoEfectivo,
    });
    const nuevosErrores: Record<string, string> = {};
    if (!validacion.success) {
      for (const issue of validacion.error.issues) {
        const campo = String(issue.path[0] ?? "general");
        nuevosErrores[campo] = issue.message;
      }
    }
    if (!archivo) {
      nuevosErrores.archivo = "Seleccioná una imagen PNG, JPEG o WEBP.";
    }
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    try {
      const creada = await subir.mutateAsync({
        partidoId: partidoEfectivo,
        equipoId: equipoEfectivo,
        archivo: archivo!,
      });
      mostrarExito("Evidencia subida", `SHA-256: ${creada.sha256.slice(0, 16)}…`);
      setArchivo(null);
      setErrores({});
      alCerrar();
    } catch (error) {
      mostrarError(error, "Django");
    }
  }

  const opcionesTorneo =
    torneosLista.length > 0
      ? torneosLista.map((t) => ({ value: t.id, label: `${t.nombre} (${t.estado})` }))
      : [{ value: "", label: "No hay torneos disponibles" }];

  const opcionesPartido =
    partidosJugables.length > 0
      ? partidosJugables.map((p) => ({
          value: p.id,
          label: `R${p.ronda} #${p.posicionEnRonda + 1} · ${p.equipoANombre ?? "TBD"} vs ${p.equipoBNombre ?? "TBD"} (${p.estado})`,
        }))
      : [{ value: "", label: "Este torneo aún no tiene partidos armados" }];

  const opcionesEquipo =
    equiposDelPartido.length > 0
      ? equiposDelPartido
      : [{ value: "", label: "Seleccioná un partido primero" }];

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Subir captura de evidencia"
      descripcion="Se valida formato con Pillow (PNG, JPEG, WEBP hasta 5 MB) y se calcula SHA-256 en Django."
    >
      <form onSubmit={(e) => void manejarEnvio(e)} className="space-y-4">
        {!partidoIdInicial && (
          <>
            <Select
              etiqueta="Torneo"
              value={torneoEfectivo}
              onChange={(e) => {
                setTorneoId(e.target.value);
                setPartidoId("");
                setEquipoId("");
              }}
              opciones={opcionesTorneo}
              disabled={torneosLista.length === 0}
            />
            <Select
              etiqueta="Partido"
              value={partidoEfectivo}
              onChange={(e) => {
                setPartidoId(e.target.value);
                setEquipoId("");
              }}
              opciones={opcionesPartido}
              error={errores.partidoId}
              disabled={partidosJugables.length === 0}
            />
          </>
        )}

        {!equipoIdInicial && (
          <Select
            etiqueta="Equipo"
            value={equipoEfectivo}
            onChange={(e) => setEquipoId(e.target.value)}
            opciones={opcionesEquipo}
            error={errores.equipoId}
            disabled={equiposDelPartido.length === 0}
          />
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="archivo-evidencia"
            className="block text-xs font-medium text-muted"
          >
            Captura de pantalla (PNG, JPEG o WEBP · máx. 5 MB)
          </label>
          <input
            id="archivo-evidencia"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => manejarArchivo(e.target.files?.[0] ?? null)}
            className="block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-sm file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:text-xs file:font-medium file:text-accent hover:border-border-strong"
          />
          {archivo && (
            <p className="text-xs text-success">
              {archivo.name} ({formatearBytes(archivo.size)})
            </p>
          )}
          {errores.archivo && (
            <p className="text-xs text-danger" role="alert">
              {errores.archivo}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            cargando={subir.isPending}
            disabled={!partidoEfectivo || !equipoEfectivo}
          >
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            Subir evidencia
          </Button>
        </div>
      </form>
    </Modal>
  );
}
