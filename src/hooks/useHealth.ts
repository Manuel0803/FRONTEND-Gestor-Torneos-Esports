import { useQuery } from "@tanstack/react-query";
import { apiDjango } from "../api/apiDjango";
import { apiExpress } from "../api/apiExpress";
import type {
  DjangoHealthRespuesta,
  ExpressHealthRespuesta,
  ExpressReadyRespuesta,
  SaludServicio,
} from "../types/api";

async function consultarServicio(
  id: SaludServicio["id"],
  nombre: string,
  origen: SaludServicio["origen"],
  fn: () => Promise<ExpressHealthRespuesta | ExpressReadyRespuesta | DjangoHealthRespuesta>
): Promise<SaludServicio> {
  const inicio = performance.now();
  try {
    const data = await fn();
    const latenciaMs = performance.now() - inicio;
    const status = String(data.status ?? "").toLowerCase();
    const ok = status === "ok" || status === "ready" || status === "healthy" || status === "up";
    const lagCrudo = "eventLoopLagMs" in data ? data.eventLoopLagMs : undefined;
    const eventLoopMetricas =
      lagCrudo && typeof lagCrudo === "object" ? lagCrudo : undefined;
    const eventLoopLagMs =
      typeof lagCrudo === "number"
        ? lagCrudo
        : eventLoopMetricas
          ? eventLoopMetricas.p95Ms
          : undefined;
    return {
      id,
      nombre,
      origen,
      ok,
      latenciaMs,
      eventLoopLagMs,
      eventLoopMetricas,
      detalle: data.status,
    };
  } catch (err) {
    const latenciaMs = performance.now() - inicio;
    const detalle = err instanceof Error ? err.message : "Sin respuesta";
    return {
      id,
      nombre,
      origen,
      ok: false,
      latenciaMs,
      detalle,
    };
  }
}

export function useHealth() {
  return useQuery({
    queryKey: ["servicios", "salud"],
    queryFn: async (): Promise<SaludServicio[]> => {
      return Promise.all([
        consultarServicio("express-health", "Express /health", "Express", () =>
          apiExpress.get<ExpressHealthRespuesta>("/health")
        ),
        consultarServicio("express-ready", "Express /ready", "Express", () =>
          apiExpress.get<ExpressReadyRespuesta>("/ready")
        ),
        consultarServicio("django-health", "Django /health", "Django", () =>
          apiDjango.get<DjangoHealthRespuesta>("/health")
        ),
      ]);
    },
    refetchInterval: 10_000,
    refetchOnWindowFocus: false,
  });
}
