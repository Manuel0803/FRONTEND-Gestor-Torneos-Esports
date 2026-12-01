import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDjango } from "../api/apiDjango";
import type {
  ActualizarJugadorPayload,
  AplicarSancionPayload,
  AplicarSancionRespuesta,
  CrearJugadorPayload,
  FiltrosJugadores,
  Jugador,
  LevantarSancionesRespuesta,
  ListarJugadoresRespuesta,
} from "../types/api";

function construirQueryJugadores(filtros: FiltrosJugadores): string {
  const params = new URLSearchParams();
  if (filtros.juego?.trim()) params.set("juego", filtros.juego.trim());
  if (filtros.region?.trim()) params.set("region", filtros.region.trim());
  if (filtros.verificado === "true" || filtros.verificado === "false") {
    params.set("verificado", filtros.verificado);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useJugadores(filtros: FiltrosJugadores) {
  return useQuery({
    queryKey: ["jugadores", filtros],
    queryFn: () =>
      apiDjango.get<ListarJugadoresRespuesta>(
        `/api/jugadores${construirQueryJugadores(filtros)}`
      ),
  });
}

export function useCrearJugador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CrearJugadorPayload) =>
      apiDjango.post<Jugador>("/api/jugadores", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jugadores"] });
    },
  });
}

export function useActualizarJugador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: ActualizarJugadorPayload) =>
      apiDjango.patch<Jugador>(`/api/jugadores/${encodeURIComponent(id)}`, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jugadores"] });
    },
  });
}

export function useAplicarSancion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jugadorId, motivo, severidad }: AplicarSancionPayload) =>
      apiDjango.post<AplicarSancionRespuesta>(
        `/api/jugadores/${encodeURIComponent(jugadorId)}/sanciones`,
        { motivo, severidad }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jugadores"] });
    },
  });
}

export function useLevantarSanciones() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jugadorId: string) =>
      apiDjango.delete<LevantarSancionesRespuesta>(
        `/api/jugadores/${encodeURIComponent(jugadorId)}/sanciones`
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jugadores"] });
    },
  });
}
