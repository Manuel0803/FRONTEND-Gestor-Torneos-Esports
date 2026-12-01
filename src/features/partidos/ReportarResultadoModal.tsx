import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { useReportarResultado } from "../../hooks/usePartidos";
import { useLlavePublica, useTorneos } from "../../hooks/useTorneos";
import type { Equipo, ResultadoReporte } from "../../types/api";

const esquemaReporte = z.object({
  partidoId: z.string().trim().uuid("Seleccioná un partido válido"),
  equipoId: z.string().trim().uuid("Seleccioná un equipo válido"),
  resultado: z.enum(["GANA_A", "GANA_B"]),
  evidenciaUrl: z
    .string()
    .trim()
    .refine((val) => val === "" || z.string().url().safeParse(val).success, {
      message: "Debe ser una URL válida (ej. https://...)",
    }),
});

interface ReportarResultadoModalProps {
  abierto: boolean;
  alCerrar: () => void;
  equipos: Equipo[];
  partidoIdInicial?: string;
  equipoIdInicial?: string;
}

export function ReportarResultadoModal({
  abierto,
  alCerrar,
  equipos,
  partidoIdInicial = "",
  equipoIdInicial = "",
}: ReportarResultadoModalProps) {
  const { mostrarExito, mostrarError } = useToast();
  const reportar = useReportarResultado();
  const torneosQuery = useTorneos();

  const torneosConLlave = (torneosQuery.data ?? []).filter((t) => t.estado !== "ABIERTO");
  const torneosLista = torneosConLlave.length > 0 ? torneosConLlave : (torneosQuery.data ?? []);

  const [torneoId, setTorneoId] = useState("");
  const [partidoId, setPartidoId] = useState(partidoIdInicial);
  const [equipoId, setEquipoId] = useState(equipoIdInicial);
  const [resultado, setResultado] = useState<ResultadoReporte>("GANA_A");
  const [evidenciaUrl, setEvidenciaUrl] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (abierto) {
      setPartidoId(partidoIdInicial);
      setEquipoId(equipoIdInicial || equipos[0]?.id || "");
      setResultado("GANA_A");
      setEvidenciaUrl("");
      setErrores({});
    }
  }, [abierto, partidoIdInicial, equipoIdInicial, equipos]);

  const torneoEfectivo = torneoId || torneosLista[0]?.id || "";
  const llaveQuery = useLlavePublica(!partidoIdInicial ? torneoEfectivo || undefined : undefined);
  const partidosReportables = (llaveQuery.data?.partidos ?? []).filter(
    (p) => !p.esBye && p.equipoAId && p.equipoBId && p.estado !== "CONFIRMADO"
  );

  const partidoEfectivo =
    partidoIdInicial ||
    (partidosReportables.some((p) => p.id === partidoId)
      ? partidoId
      : partidosReportables[0]?.id ?? "");

  const partidoActual = partidosReportables.find((p) => p.id === partidoEfectivo);

  const equiposElegibles = partidoActual
    ? equipos.filter(
        (eq) => eq.id === partidoActual.equipoAId || eq.id === partidoActual.equipoBId
      )
    : equipos;
  const listaEquipos = equiposElegibles.length > 0 ? equiposElegibles : equipos;

  const equipoEfectivo =
    equipoIdInicial ||
    (listaEquipos.some((eq) => eq.id === equipoId) ? equipoId : listaEquipos[0]?.id ?? "");

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const validacion = esquemaReporte.safeParse({
      partidoId: partidoEfectivo,
      equipoId: equipoEfectivo,
      resultado,
      evidenciaUrl,
    });

    if (!validacion.success) {
      const mapa: Record<string, string> = {};
      for (const issue of validacion.error.issues) {
        const clave = String(issue.path[0] ?? "general");
        if (!mapa[clave]) mapa[clave] = issue.message;
      }
      setErrores(mapa);
      return;
    }

    setErrores({});
    try {
      const res = await reportar.mutateAsync({
        partidoId: validacion.data.partidoId,
        equipoId: validacion.data.equipoId,
        resultado: validacion.data.resultado,
        evidenciaUrl: validacion.data.evidenciaUrl || undefined,
      });

      if (res.enDisputa) {
        mostrarExito(
          "Reporte registrado · En disputa",
          "Los reportes se contradicen; el partido pasó a EN_DISPUTA para revisión arbitral."
        );
      } else {
        mostrarExito(
          "Reporte registrado",
          `Estado actual del partido: ${res.estado}.`
        );
      }
      alCerrar();
    } catch (err) {
      mostrarError(err, "Express");
    }
  }

  const opcionesTorneo =
    torneosLista.length > 0
      ? torneosLista.map((t) => ({ value: t.id, label: `${t.nombre} (${t.estado})` }))
      : [{ value: "", label: "No hay torneos en curso" }];

  const opcionesPartido =
    partidosReportables.length > 0
      ? partidosReportables.map((p) => ({
          value: p.id,
          label: `R${p.ronda} #${p.posicionEnRonda + 1} · ${p.equipoANombre ?? "Equipo A"} vs ${p.equipoBNombre ?? "Equipo B"} (${p.estado})`,
        }))
      : [{ value: "", label: "No hay partidos pendientes de reporte" }];

  const opcionesEquipo =
    listaEquipos.length > 0
      ? listaEquipos.map((eq) => ({ value: eq.id, label: eq.nombre }))
      : [{ value: "", label: "Primero creá un equipo" }];

  const etiquetaA = partidoActual?.equipoANombre
    ? `Gana ${partidoActual.equipoANombre} (Equipo A)`
    : "Gana Equipo A";
  const etiquetaB = partidoActual?.equipoBNombre
    ? `Gana ${partidoActual.equipoBNombre} (Equipo B)`
    : "Gana Equipo B";

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Reportar resultado de partido"
      descripcion="Si ambos capitanes coinciden, el ganador avanza; si se contradicen, pasa a EN_DISPUTA."
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        {!partidoIdInicial && (
          <>
            <Select
              etiqueta="Torneo"
              value={torneoEfectivo}
              onChange={(e) => {
                setTorneoId(e.target.value);
                setPartidoId("");
              }}
              opciones={opcionesTorneo}
              disabled={torneosLista.length === 0}
            />
            <Select
              etiqueta="Partido"
              value={partidoEfectivo}
              onChange={(e) => setPartidoId(e.target.value)}
              opciones={opcionesPartido}
              error={errores.partidoId}
              disabled={partidosReportables.length === 0}
            />
          </>
        )}

        <Select
          etiqueta="Tu equipo"
          value={equipoEfectivo}
          onChange={(e) => setEquipoId(e.target.value)}
          opciones={opcionesEquipo}
          error={errores.equipoId}
          disabled={listaEquipos.length === 0}
        />

        <Select
          etiqueta="Resultado reportado"
          value={resultado}
          onChange={(e) => setResultado(e.target.value as ResultadoReporte)}
          opciones={[
            { value: "GANA_A", label: etiquetaA },
            { value: "GANA_B", label: etiquetaB },
          ]}
          error={errores.resultado}
        />

        <Input
          etiqueta="URL de captura de evidencia (opcional)"
          type="url"
          value={evidenciaUrl}
          onChange={(e) => setEvidenciaUrl(e.target.value)}
          placeholder="https://capturas.ejemplo.com/match-1.png"
          ayuda="Dejalo vacío si no adjuntás enlace externo."
          error={errores.evidenciaUrl}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variante="ghost" onClick={alCerrar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variante="primary"
            disabled={!partidoEfectivo || listaEquipos.length === 0}
            cargando={reportar.isPending}
          >
            Enviar reporte
          </Button>
        </div>
      </form>
    </Modal>
  );
}
