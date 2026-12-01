import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDjango } from "../api/apiDjango";
import { apiExpress } from "../api/apiExpress";
import { normalizarErrorDesconocido } from "../api/errors";
import { generarClaveIdempotencia } from "../lib/idempotency";
import type {
  ActualizarSimuladorPayload,
  EstadoSimulador,
  Inscripcion,
  ModoSimulador,
  PruebaFailClosedRegistro,
} from "../types/api";

export function useEstadoSimulador() {
  return useQuery({
    queryKey: ["simulador", "estado"],
    queryFn: () => apiDjango.get<EstadoSimulador>("/api/estado-simulador"),
    refetchInterval: 10000,
  });
}

export function useActualizarSimulador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ActualizarSimuladorPayload) =>
      apiDjango.post<EstadoSimulador>("/api/estado-simulador", payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["simulador", "estado"], data);
    },
  });
}

interface ProbarInscripcionInput {
  torneoId: string;
  torneoNombre: string;
  equipoId: string;
  jugadorIds: string[];
  modoSimulador: ModoSimulador;
}

export function useProbarInscripcionFailClosed() {
  return useMutation({
    mutationFn: async (
      input: ProbarInscripcionInput
    ): Promise<PruebaFailClosedRegistro> => {
      const iniciadoEn = new Date().toISOString();
      const inicio = performance.now();

      try {
        const respuesta = await apiExpress.post<Inscripcion>(
          `/torneos/${input.torneoId}/inscripciones`,
          {
            equipoId: input.equipoId,
            jugadorIds: input.jugadorIds,
          }
        );
        const duracionMs = Math.round(performance.now() - inicio);
        return {
          id: generarClaveIdempotencia(),
          modoSimulador: input.modoSimulador,
          torneoId: input.torneoId,
          torneoNombre: input.torneoNombre,
          equipoId: input.equipoId,
          iniciadoEn,
          duracionMs,
          status: 201,
          exito: true,
          esFailClosed: false,
          titulo: "Inscripción aceptada (201 Created)",
          detalle: `Inscripción ${respuesta.id} registrada con orden #${respuesta.ordenInscripcion}.`,
        };
      } catch (err) {
        const duracionMs = Math.round(performance.now() - inicio);
        const normalizado = normalizarErrorDesconocido(err, "Express");
        const esFailClosed =
          normalizado.status === 503 ||
          normalizado.titulo.includes("ServicioExternoNoDisponible") ||
          normalizado.detalle.includes("ServicioExternoNoDisponible");
        return {
          id: generarClaveIdempotencia(),
          modoSimulador: input.modoSimulador,
          torneoId: input.torneoId,
          torneoNombre: input.torneoNombre,
          equipoId: input.equipoId,
          iniciadoEn,
          duracionMs,
          status: normalizado.status || 503,
          exito: false,
          esFailClosed,
          titulo: normalizado.titulo,
          detalle: normalizado.detalle,
          correlationId: normalizado.correlationId,
        };
      }
    },
  });
}
