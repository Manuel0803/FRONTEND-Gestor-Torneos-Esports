import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiExpress } from "../api/apiExpress";
import type {
  ArmarLlaveRespuesta,
  CrearTorneoPayload,
  LlavePublicaRespuesta,
  SimulacionMasivaPayload,
  SimulacionMasivaRespuesta,
  Torneo,
} from "../types/api";

export function useTorneos() {
  return useQuery({
    queryKey: ["torneos"],
    queryFn: () => apiExpress.get<Torneo[]>("/torneos"),
  });
}

export function useLlavePublica(torneoId: string | undefined) {
  return useQuery({
    queryKey: ["torneos", torneoId, "llave"],
    queryFn: () => apiExpress.get<LlavePublicaRespuesta>(`/torneos/${torneoId}/llave-publica`),
    enabled: Boolean(torneoId),
  });
}

export function useCrearTorneo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CrearTorneoPayload) => apiExpress.post<Torneo>("/torneos", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
    },
  });
}

export function useArmarLlave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (torneoId: string) =>
      apiExpress.post<ArmarLlaveRespuesta>(`/torneos/${torneoId}/llave`),
    onSuccess: (_data, torneoId) => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
      void queryClient.invalidateQueries({ queryKey: ["torneos", torneoId, "llave"] });
    },
  });
}

export function useSimulacionMasiva() {
  return useMutation({
    mutationFn: (payload: SimulacionMasivaPayload) =>
      apiExpress.post<SimulacionMasivaRespuesta>("/torneos/simulacion-masiva", payload),
  });
}
