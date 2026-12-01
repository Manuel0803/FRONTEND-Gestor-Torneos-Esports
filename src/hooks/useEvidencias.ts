import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDjango } from "../api/apiDjango";
import type {
  EstadisticasEvidencias,
  Evidencia,
  EvidenciasPorPartidoRespuesta,
  FiltrosEvidencias,
  ListarEvidenciasRespuesta,
  RevisarEvidenciaPayload,
  RevisarEvidenciaRespuesta,
  SubirEvidenciaPayload,
  VerificarIntegridadPayload,
  VerificarIntegridadRespuesta,
} from "../types/api";

function construirQuery(filtros: FiltrosEvidencias): string {
  const params = new URLSearchParams();
  if (filtros.equipoId?.trim()) params.set("equipoId", filtros.equipoId.trim());
  if (filtros.estadoRevision) params.set("estadoRevision", filtros.estadoRevision);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useEvidencias(filtros: FiltrosEvidencias = {}) {
  return useQuery({
    queryKey: ["evidencias", filtros],
    queryFn: () =>
      apiDjango.get<ListarEvidenciasRespuesta>(`/api/evidencias${construirQuery(filtros)}`),
  });
}

export function useEvidenciasPorPartido(partidoId: string | undefined) {
  return useQuery({
    queryKey: ["evidencias", "partido", partidoId],
    queryFn: () =>
      apiDjango.get<EvidenciasPorPartidoRespuesta>(`/api/partidos/${partidoId}/evidencias`),
    enabled: Boolean(partidoId),
  });
}

export function useEstadisticasEvidencias(habilitado = true) {
  return useQuery({
    queryKey: ["evidencias", "estadisticas"],
    queryFn: () => apiDjango.get<EstadisticasEvidencias>("/api/estadisticas/evidencias"),
    enabled: habilitado,
  });
}

export function useSubirEvidencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ partidoId, equipoId, archivo }: SubirEvidenciaPayload) => {
      const formData = new FormData();
      formData.append("partidoId", partidoId);
      formData.append("equipoId", equipoId);
      formData.append("archivo", archivo);
      return apiDjango.post<Evidencia>("/api/evidencias/upload", formData);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["evidencias"] });
    },
  });
}

export function useRevisarEvidencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ evidenciaId, estadoRevision, motivo }: RevisarEvidenciaPayload) =>
      apiDjango.patch<RevisarEvidenciaRespuesta>(`/api/evidencias/${evidenciaId}/revision`, {
        estadoRevision,
        motivo: motivo ?? "",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["evidencias"] });
    },
  });
}

export function useEliminarEvidencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (evidenciaId: string) =>
      apiDjango.delete<void>(`/api/evidencias/${evidenciaId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["evidencias"] });
    },
  });
}

export function useVerificarIntegridad() {
  return useMutation({
    mutationFn: (payload: VerificarIntegridadPayload = {}) =>
      apiDjango.post<VerificarIntegridadRespuesta>("/api/evidencias/verificar-integridad", payload),
  });
}
