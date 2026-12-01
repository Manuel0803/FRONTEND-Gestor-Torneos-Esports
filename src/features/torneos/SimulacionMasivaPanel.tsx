import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, Cpu, Play, Zap } from "lucide-react";
import { apiExpress } from "../../api/apiExpress";
import { Badge, ServiceBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { useToast } from "../../context/ToastContext";
import { useHealth } from "../../hooks/useHealth";
import { useSimulacionMasiva } from "../../hooks/useTorneos";
import { formatearMs } from "../../lib/formatters";
import type {
  EventLoopLagMetricas,
  ExpressHealthRespuesta,
  ModoSimulacion,
  SimulacionMasivaRespuesta,
} from "../../types/api";
import { LagBarras } from "./LagBarras";

interface ResultadoMedido {
  respuesta: SimulacionMasivaRespuesta;
  latenciaHealthMaxMs: number;
  eventLoop: EventLoopLagMetricas;
}

async function medirHealthDurante<T>(
  promesa: Promise<T>
): Promise<{ resultado: T; latenciaHealthMaxMs: number; eventLoop: EventLoopLagMetricas }> {
  let activo = true;
  let latenciaMax = 0;
  let ultimoLag: EventLoopLagMetricas = { p50Ms: 0, p95Ms: 0, p99Ms: 0, maxMs: 0 };

  const sondeo = async () => {
    while (activo) {
      const t0 = performance.now();
      try {
        const res = await apiExpress.get<ExpressHealthRespuesta>("/health");
        const dt = performance.now() - t0;
        if (dt > latenciaMax) latenciaMax = dt;
        if (res.eventLoopLagMs && typeof res.eventLoopLagMs === "object") {
          ultimoLag = res.eventLoopLagMs;
        }
      } catch {
        break;
      }
      await new Promise((r) => setTimeout(r, 120));
    }
  };

  const tareaSondeo = sondeo();
  try {
    const resultado = await promesa;
    activo = false;
    await tareaSondeo;
    try {
      const finalHealth = await apiExpress.get<ExpressHealthRespuesta>("/health");
      if (finalHealth.eventLoopLagMs && typeof finalHealth.eventLoopLagMs === "object") {
        ultimoLag = finalHealth.eventLoopLagMs;
      }
    } catch {
      return { resultado, latenciaHealthMaxMs: latenciaMax, eventLoop: ultimoLag };
    }
    return { resultado, latenciaHealthMaxMs: latenciaMax, eventLoop: ultimoLag };
  } catch (err) {
    activo = false;
    await tareaSondeo;
    throw err;
  }
}

export function SimulacionMasivaPanel() {
  const queryClient = useQueryClient();
  const { data: saludServicios } = useHealth();
  const simulacion = useSimulacionMasiva();
  const { mostrarExito, mostrarError } = useToast();

  const [cantidadEquipos, setCantidadEquipos] = useState("1024");
  const [cantidadJugadores, setCantidadJugadores] = useState("5000");
  const [rondasHistoricas, setRondasHistoricas] = useState("120");
  const [semilla, setSemilla] = useState("torneo-masivo-1024");
  const [modoActivo, setModoActivo] = useState<ModoSimulacion | null>(null);
  const [resultados, setResultados] = useState<Partial<Record<ModoSimulacion, ResultadoMedido>>>({});

  const expressHealth = saludServicios?.find((s) => s.id === "express-health");

  async function ejecutarModo(modo: ModoSimulacion) {
    setModoActivo(modo);
    try {
      const medicion = await medirHealthDurante(
        simulacion.mutateAsync({
          modo,
          cantidadEquipos: Math.max(1024, Number(cantidadEquipos) || 1024),
          cantidadJugadoresElo: Math.max(1000, Number(cantidadJugadores) || 5000),
          rondasHistoricas: Math.max(10, Number(rondasHistoricas) || 120),
          semilla: semilla.trim() || "torneo-masivo-1024",
        })
      );
      setResultados((prev) => ({
        ...prev,
        [modo]: {
          respuesta: medicion.resultado,
          latenciaHealthMaxMs: medicion.latenciaHealthMaxMs,
          eventLoop: medicion.eventLoop,
        },
      }));
      void queryClient.invalidateQueries({ queryKey: ["servicios", "salud"] });
      mostrarExito(
        `Simulación ${modo} completada`,
        `${medicion.resultado.totalPartidosGenerados} partidos en ${formatearMs(medicion.resultado.duracionCalculoMs)}.`
      );
    } catch (err) {
      mostrarError(err, "Express");
    } finally {
      setModoActivo(null);
    }
  }

  const escalaMax = Math.max(
    resultados.worker?.eventLoop.maxMs ?? 0,
    resultados.ingenuo?.eventLoop.maxMs ?? 0,
    expressHealth?.eventLoopMetricas?.maxMs ?? 0,
    100
  );

  const ultimoResultado = resultados.worker?.respuesta ?? resultados.ingenuo?.respuesta;

  return (
    <div className="space-y-6">
      <Card
        titulo="Parámetros de simulación"
        descripcion="Genera una llave completa de 1024+ equipos y recalcula ELO histórico en Express."
        acciones={<ServiceBadge origen="Express" />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            etiqueta="Equipos (min 1024)"
            type="number"
            min={1024}
            max={4096}
            value={cantidadEquipos}
            onChange={(e) => setCantidadEquipos(e.target.value)}
          />
          <Input
            etiqueta="Jugadores ELO"
            type="number"
            min={1000}
            max={20000}
            value={cantidadJugadores}
            onChange={(e) => setCantidadJugadores(e.target.value)}
          />
          <Input
            etiqueta="Rondas históricas"
            type="number"
            min={10}
            max={500}
            value={rondasHistoricas}
            onChange={(e) => setRondasHistoricas(e.target.value)}
          />
          <Input
            etiqueta="Semilla determinista"
            value={semilla}
            onChange={(e) => setSemilla(e.target.value)}
          />
        </div>

        {expressHealth?.eventLoopMetricas && (
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Activity className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              Event Loop en vivo (/health):
            </span>
            <span className="font-mono">p50 {formatearMs(expressHealth.eventLoopMetricas.p50Ms)}</span>
            <span className="font-mono">p95 {formatearMs(expressHealth.eventLoopMetricas.p95Ms)}</span>
            <span className="font-mono">p99 {formatearMs(expressHealth.eventLoopMetricas.p99Ms)}</span>
            <span className="font-mono">max {formatearMs(expressHealth.eventLoopMetricas.maxMs)}</span>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(["worker", "ingenuo"] as const).map((modo) => {
          const datos = resultados[modo];
          const esWorker = modo === "worker";
          return (
            <Card
              key={modo}
              titulo={esWorker ? "Modo Worker (worker_threads)" : "Modo Ingenuo (Hilo principal)"}
              descripcion={
                esWorker
                  ? "Delega el cómputo a un hilo trabajador sin bloquear /health."
                  : "Ejecuta sincrónicamente en el Event Loop principal de Node.js."
              }
              acciones={
                <Badge
                  variante={esWorker ? "success" : "warning"}
                  icono={
                    esWorker ? (
                      <Zap className="h-3 w-3" strokeWidth={1.75} />
                    ) : (
                      <Cpu className="h-3 w-3" strokeWidth={1.75} />
                    )
                  }
                >
                  {modo}
                </Badge>
              }
            >
              <div className="space-y-4">
                <Button
                  variante={esWorker ? "primary" : "secondary"}
                  cargando={modoActivo === modo}
                  disabled={modoActivo !== null}
                  onClick={() => ejecutarModo(modo)}
                  icono={<Play className="h-4 w-4" strokeWidth={1.5} />}
                  className="w-full"
                >
                  Ejecutar modo {modo}
                </Button>

                {datos ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-md border border-border bg-surface p-2.5">
                        <p className="text-[11px] text-faint">Cálculo</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                          {formatearMs(datos.respuesta.duracionCalculoMs)}
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-surface p-2.5">
                        <p className="text-[11px] text-faint">/health pico</p>
                        <p
                          className={`mt-0.5 font-mono text-sm font-semibold ${
                            datos.latenciaHealthMaxMs >= 100 ? "text-danger" : "text-success"
                          }`}
                        >
                          {formatearMs(datos.latenciaHealthMaxMs)}
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-surface p-2.5">
                        <p className="text-[11px] text-faint">Partidos</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                          {datos.respuesta.totalPartidosGenerados}
                        </p>
                      </div>
                    </div>

                    <LagBarras
                      metricas={datos.eventLoop}
                      escalaMaxMs={escalaMax}
                      alerta={!esWorker && datos.eventLoop.p95Ms >= 100}
                    />
                  </div>
                ) : (
                  <p className="py-6 text-center text-xs text-faint">
                    Ejecutá este modo para comparar el impacto en el Event Loop.
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {ultimoResultado && (
        <Card
          titulo="Top 5 Ranking ELO recalculado"
          descripcion={`${ultimoResultado.rankingElo.totalJugadoresRecalculados} jugadores procesados en ${ultimoResultado.rankingElo.rondasHistoricasProcesadas} rondas históricas.`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-faint">
                  <th className="py-2 pr-4">#</th>
                  <th className="py-2 pr-4">Jugador</th>
                  <th className="py-2 pr-4">ELO</th>
                  <th className="py-2 pr-4">Partidas</th>
                  <th className="py-2">Victorias</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {ultimoResultado.rankingElo.top10.slice(0, 5).map((j, idx) => (
                  <tr key={j.jugadorId} className="hover:bg-surface-hover">
                    <td className="py-2 pr-4 font-mono text-faint">{idx + 1}</td>
                    <td className="py-2 pr-4 font-mono text-foreground">{j.jugadorId}</td>
                    <td className="py-2 pr-4 font-mono font-semibold text-accent">{j.puntosElo}</td>
                    <td className="py-2 pr-4 font-mono text-muted">{j.partidasJugadas}</td>
                    <td className="py-2 font-mono text-success">{j.victorias}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
