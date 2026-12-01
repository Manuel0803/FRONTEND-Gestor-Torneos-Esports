import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiExpress } from "../api/apiExpress";
import type {
  ConfirmarCheckinPayload,
  CrearEquipoPayload,
  Equipo,
  EquipoCreado,
  InscribirEquipoPayload,
  Inscripcion,
  ListarEquiposRespuesta,
} from "../types/api";

export function useEquipos(habilitado = true) {
  return useQuery({
    queryKey: ["equipos"],
    queryFn: async (): Promise<Equipo[]> => {
      const data = await apiExpress.get<ListarEquiposRespuesta>("/equipos");
      return data.equipos;
    },
    enabled: habilitado,
  });
}

export function useCrearEquipo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CrearEquipoPayload) =>
      apiExpress.post<EquipoCreado>("/equipos", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["equipos"] });
    },
  });
}

export function useInscribirEquipo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ torneoId, equipoId, jugadorIds }: InscribirEquipoPayload) =>
      apiExpress.post<Inscripcion>(`/torneos/${torneoId}/inscripciones`, {
        equipoId,
        jugadorIds,
      }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
      void queryClient.invalidateQueries({
        queryKey: ["torneos", variables.torneoId, "llave"],
      });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}

export function useConfirmarCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ torneoId, equipoId }: ConfirmarCheckinPayload) =>
      apiExpress.post<Inscripcion>(`/torneos/${torneoId}/checkin`, { equipoId }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["torneos"] });
      void queryClient.invalidateQueries({
        queryKey: ["torneos", variables.torneoId, "llave"],
      });
    },
  });
}
