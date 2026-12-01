import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { apiExpress } from "../api/apiExpress";
import { useTorneos } from "./useTorneos";
import type { LlavePublicaRespuesta } from "../types/api";

export interface OpcionSelector {
  value: string;
  label: string;
}

export function useCatalogoTorneos() {
  const torneosQuery = useTorneos();
  const torneos = torneosQuery.data ?? [];

  const llavesQueries = useQueries({
    queries: torneos.map((t) => ({
      queryKey: ["torneos", t.id, "llave"],
      queryFn: () =>
        apiExpress.get<LlavePublicaRespuesta>(`/torneos/${t.id}/llave-publica`),
      staleTime: 30000,
    })),
  });

  return useMemo(() => {
    const partidosPorId = new Map<string, string>();
    const equiposPorId = new Map<string, string>();
    const opcionesPartidos: OpcionSelector[] = [];

    for (const q of llavesQueries) {
      const llave = q.data;
      if (!llave) continue;

      for (const participante of llave.participantes) {
        if (!equiposPorId.has(participante.equipoId)) {
          equiposPorId.set(participante.equipoId, participante.nombre);
        }
      }

      for (const p of llave.partidos) {
        if (p.equipoAId && p.equipoANombre) {
          equiposPorId.set(p.equipoAId, p.equipoANombre);
        }
        if (p.equipoBId && p.equipoBNombre) {
          equiposPorId.set(p.equipoBId, p.equipoBNombre);
        }
        if (!p.esBye && (p.equipoAId || p.equipoBId)) {
          const etiquetaPartido = `${p.equipoANombre ?? "TBD"} vs ${p.equipoBNombre ?? "TBD"}`;
          const etiquetaCompleta = `${llave.torneo.nombre} · R${p.ronda} · ${etiquetaPartido}`;
          partidosPorId.set(p.id, etiquetaPartido);
          opcionesPartidos.push({ value: p.id, label: etiquetaCompleta });
        }
      }
    }

    const opcionesEquipos: OpcionSelector[] = Array.from(equiposPorId.entries()).map(
      ([id, nombre]) => ({ value: id, label: nombre })
    );

    return {
      partidosPorId,
      equiposPorId,
      opcionesPartidos,
      opcionesEquipos,
    };
  }, [llavesQueries]);
}
