import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiExpress } from "../api/apiExpress";
import type {
  AgendaItem,
  AgendaRespuesta,
  AnularPartidoPayload,
  AnularPartidoRespuesta,
  ReportarResultadoPayload,
  ReportarResultadoRespuesta,
  ResolverDisputaPayload,
  ResolverDisputaRespuesta,
} from "../types/api";

export function useAgendaJugador(habilitado = true) {
  return useQuery({
    queryKey: ["agenda"],
    queryFn: async (): Promise<AgendaItem[]> => {
      const data = await apiExpress.get<AgendaRespuesta>("/jugadores/me/agenda");
      return data.agenda;
    },
    enabled: habilitado,
  });
}

export function useReportarResultado() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ partidoId, equipoId, resultado, evidenciaUrl }: ReportarResultadoPayload) => {
      const body: { equipoId: string; resultado: "GANA_A" | "GANA_B"; evidenciaUrl?: string } = {
        equipoId,
        resultado,
      };
      if (evidenciaUrl && evidenciaUrl.trim().length > 0) {
        body.evidenciaUrl = evidenciaUrl.trim();
      }
      return apiExpress.post<ReportarResultadoRespuesta>(`/partidos/${partidoId}/reportes`, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
    },
  });
}

export function useResolverDisputa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ partidoId, ganadorId, motivo }: ResolverDisputaPayload) =>
      apiExpress.post<ResolverDisputaRespuesta>(`/partidos/${partidoId}/resolver-disputa`, {
        ganadorId,
        motivo: motivo.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}

export function useAnularPartido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ partidoId, resolucion, ganadorId, motivo }: AnularPartidoPayload) => {
      const body: {
        resolucion: "REJUGAR" | "VICTORIA_ADMINISTRATIVA";
        ganadorId?: string;
        motivo: string;
      } = {
        resolucion,
        motivo: motivo.trim(),
      };
      if (resolucion === "VICTORIA_ADMINISTRATIVA" && ganadorId) {
        body.ganadorId = ganadorId;
      }
      return apiExpress.post<AnularPartidoRespuesta>(`/partidos/${partidoId}/anular`, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}
