export type RolUsuario = "ORGANIZADOR" | "ARBITRO" | "CAPITAN" | "JUGADOR";

export type OrigenServicio = "Express" | "Django";

export interface Usuario {
  id: string;
  email: string;
  nombre?: string;
  rol: RolUsuario;
  creadoEn?: string;
}

export interface AuthRespuesta {
  token?: string;
  accessToken?: string;
  usuario?: Usuario;
  user?: Usuario;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegistroPayload {
  email: string;
  password: string;
  nombre: string;
  rol: RolUsuario;
}

export interface EventLoopLagMetricas {
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
}

export interface ExpressHealthRespuesta {
  status: string;
  uptime?: number;
  eventLoopLagMs?: number | EventLoopLagMetricas;
  timestamp?: string;
}

export interface ExpressReadyRespuesta {
  status: string;
  db?: string;
  checks?: Record<string, unknown>;
}

export interface DjangoHealthRespuesta {
  status: string;
  servicio?: string;
  service?: string;
  timestamp?: string;
}

export interface ApiErrorNormalizado {
  origen: OrigenServicio;
  status: number;
  titulo: string;
  detalle: string;
  correlationId?: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  correlationId?: string;
}

export interface DjangoErrorBody {
  error?: string;
  detail?: string;
  message?: string;
}

export interface UsuarioSemilla {
  rol: RolUsuario;
  email: string;
  password: string;
  descripcion: string;
}

export interface SaludServicio {
  id: "express-health" | "express-ready" | "django-health";
  nombre: string;
  origen: OrigenServicio;
  ok: boolean;
  latenciaMs: number;
  eventLoopLagMs?: number;
  eventLoopMetricas?: EventLoopLagMetricas;
  detalle?: string;
}

export type EstadoTorneo =
  | "ABIERTO"
  | "CHECKIN"
  | "EN_CURSO"
  | "FINALIZADO"
  | "CANCELADO"
  | (string & {});

export interface Torneo {
  id: string;
  nombre: string;
  juego: string;
  formato: string;
  cupoMaximo: number;
  inscriptosActuales: number;
  tamanoEquipo: number;
  semillaSorteo?: string;
  fechaCierreInscripcion?: string;
  inicioCheckin?: string;
  finCheckin?: string;
  estado: EstadoTorneo;
}

export interface CrearTorneoPayload {
  nombre: string;
  juego: string;
  cupoMaximo: number;
  tamanoEquipo: number;
  semillaSorteo: string;
  fechaCierreInscripcion: string;
  inicioCheckin: string;
  finCheckin: string;
}

export type EstadoPartido =
  | "PENDIENTE"
  | "EN_JUEGO"
  | "CONFIRMADO"
  | "EN_DISPUTA"
  | "ANULADO"
  | "BYE"
  | (string & {});

export interface PartidoPublico {
  id: string;
  ronda: number;
  posicionEnRonda: number;
  equipoAId: string | null;
  equipoANombre: string | null;
  equipoBId: string | null;
  equipoBNombre: string | null;
  esBye: boolean;
  ganadorId: string | null;
  ganadorNombre: string | null;
  estado: EstadoPartido;
  siguientePartidoId: string | null;
  slotSiguiente: string | null;
}

export interface ParticipantePublico {
  equipoId: string;
  nombre: string;
  estadoInscripcion: string;
  checkinConfirmado: boolean;
  ordenInscripcion: number;
}

export interface LlavePublicaRespuesta {
  torneo: Torneo;
  participantes: ParticipantePublico[];
  partidos: PartidoPublico[];
}

export interface ArmarLlaveRespuesta {
  torneo: Torneo;
  totalPartidos: number;
  partidos: PartidoPublico[];
}

export type ModoSimulacion = "worker" | "ingenuo";

export interface SimulacionMasivaPayload {
  modo: ModoSimulacion;
  cantidadEquipos: number;
  cantidadJugadoresElo: number;
  rondasHistoricas: number;
  semilla: string;
}

export interface JugadorEloResumen {
  jugadorId: string;
  puntosElo: number;
  partidasJugadas: number;
  victorias: number;
}

export interface SimulacionMasivaRespuesta {
  modoEjecucion: ModoSimulacion;
  cantidadEquipos: number;
  totalPartidosGenerados: number;
  totalRondas: number;
  duracionCalculoMs: number;
  rankingElo: {
    totalJugadoresRecalculados: number;
    rondasHistoricasProcesadas: number;
    top10: JugadorEloResumen[];
  };
}

export interface Equipo {
  id: string;
  nombre: string;
}

export interface EquipoCreado extends Equipo {
  capitanId: string;
}

export interface ListarEquiposRespuesta {
  equipos: Equipo[];
}

export interface CrearEquipoPayload {
  nombre: string;
}

export interface Inscripcion {
  id: string;
  torneoId: string;
  equipoId: string;
  checkinConfirmado: boolean;
  estado: string;
  ordenInscripcion: number;
  jugadorIds: string[];
  creadoEn?: string;
}

export interface InscribirEquipoPayload {
  torneoId: string;
  equipoId: string;
  jugadorIds: string[];
}

export interface ConfirmarCheckinPayload {
  torneoId: string;
  equipoId: string;
}

export type ResultadoReporte = "GANA_A" | "GANA_B";

export interface ReportarResultadoPayload {
  partidoId: string;
  equipoId: string;
  resultado: ResultadoReporte;
  evidenciaUrl?: string;
}

export interface ReportarResultadoRespuesta {
  partidoId: string;
  estado: EstadoPartido;
  ganadorId: string | null;
  enDisputa: boolean;
}

export interface AgendaItem {
  partidoId: string;
  torneoId: string;
  ronda: number;
  posicionEnRonda: number;
  estado: EstadoPartido;
  equipoId: string;
  rivalEquipoId: string | null;
}

export interface AgendaRespuesta {
  agenda: AgendaItem[];
}

export type SeveridadSancion = "BAJA" | "MEDIA" | "ALTA" | "PERMANENTE";

export interface SancionAnticheat {
  id: string;
  jugadorId: string;
  motivo: string;
  severidad: SeveridadSancion;
  activa: boolean;
  creadaEn: string;
  levantadaEn: string | null;
}

export interface Jugador {
  id: string;
  gamerTag: string;
  juego: string;
  region: string;
  rango: string;
  verificado: boolean;
  habilitado: boolean;
  sancionesActivas: SancionAnticheat[];
  creadoEn: string;
}

export interface ListarJugadoresRespuesta {
  jugadores: Jugador[];
  total: number;
}

export interface FiltrosJugadores {
  juego?: string;
  region?: string;
  verificado?: "" | "true" | "false";
}

export interface CrearJugadorPayload {
  id?: string;
  gamerTag: string;
  juego: string;
  region: string;
  rango: string;
  verificado: boolean;
}

export interface ActualizarJugadorPayload {
  id: string;
  gamerTag?: string;
  juego?: string;
  region?: string;
  rango?: string;
  verificado?: boolean;
}

export interface AplicarSancionPayload {
  jugadorId: string;
  motivo: string;
  severidad: SeveridadSancion;
}

export interface AplicarSancionRespuesta extends SancionAnticheat {
  notificacionExpress?: unknown;
}

export interface LevantarSancionesRespuesta {
  jugadorId: string;
  sancionesLevantadas: number;
  habilitado: boolean;
  notificacionExpress?: unknown;
}

export type OrigenEvidencia = "EXTERNA" | "CARGA";

export type EstadoRevisionEvidencia = "PENDIENTE" | "APROBADA" | "RECHAZADA";

export interface Evidencia {
  id: string;
  partidoId: string;
  equipoId: string;
  origen: OrigenEvidencia;
  url: string;
  sha256: string;
  tamanoBytes: number;
  estadoRevision: EstadoRevisionEvidencia;
  motivoRevision: string;
  subidoPor: string;
  revisadoPor: string;
  creadoEn: string;
  revisadoEn: string | null;
}

export interface ListarEvidenciasRespuesta {
  total: number;
  limite: number;
  desplazamiento: number;
  resultados: Evidencia[];
}

export interface EvidenciasPorPartidoRespuesta {
  partidoId: string;
  total: number;
  resultados: Evidencia[];
}

export interface FiltrosEvidencias {
  equipoId?: string;
  estadoRevision?: "" | EstadoRevisionEvidencia;
}

export interface SubirEvidenciaPayload {
  partidoId: string;
  equipoId: string;
  archivo: File;
}

export interface RevisarEvidenciaPayload {
  evidenciaId: string;
  estadoRevision: "APROBADA" | "RECHAZADA";
  motivo?: string;
}

export interface RevisarEvidenciaRespuesta extends Evidencia {
  notificacionExpress?: unknown;
}

export interface VerificarIntegridadPayload {
  ids?: string[];
}

export interface VerificarIntegridadRespuesta {
  total: number;
  integras: number;
  corruptas: string[];
  faltantes: string[];
  esIntegro: boolean;
}

export interface EstadisticasEvidencias {
  total: number;
  porEstado: Record<EstadoRevisionEvidencia, number>;
  porOrigen: Record<OrigenEvidencia, number>;
  tamanoTotalBytes: number;
  ultimaEvidenciaEn: string | null;
}

export interface ResolverDisputaPayload {
  partidoId: string;
  ganadorId: string;
  motivo: string;
}

export interface ResolverDisputaRespuesta {
  partidoId: string;
  estado: EstadoPartido;
  ganadorId: string;
}

export type ResolucionAnulacion = "REJUGAR" | "VICTORIA_ADMINISTRATIVA";

export interface AnularPartidoPayload {
  partidoId: string;
  resolucion: ResolucionAnulacion;
  ganadorId?: string;
  motivo: string;
}

export interface AnularPartidoRespuesta {
  partidoId: string;
  resolucion: ResolucionAnulacion;
  ganadorId: string | null;
  cascadaRevertida: boolean;
}

export type ModoSimulador = "normal" | "timeout" | "error_500";

export interface EstadoSimulador {
  modo: ModoSimulador;
  latenciaMs: number;
}

export interface ActualizarSimuladorPayload {
  modo: ModoSimulador;
  latenciaMs?: number;
}

export interface PruebaFailClosedRegistro {
  id: string;
  modoSimulador: ModoSimulador;
  torneoId: string;
  torneoNombre: string;
  equipoId: string;
  iniciadoEn: string;
  duracionMs: number;
  status: number;
  exito: boolean;
  esFailClosed: boolean;
  titulo: string;
  detalle: string;
  correlationId?: string;
}

export type EstadoConexionWs =
  | "conectando"
  | "conectado"
  | "reconectando"
  | "desconectado";

export type TipoEventoTiempoReal =
  | "conexion_establecida"
  | "pong"
  | "sancion_anticheat_aplicada"
  | "sancion_anticheat_levantada"
  | "evidencia_registrada"
  | "evidencia_revisada"
  | (string & {});

export interface MensajeWsEntrante {
  evento: TipoEventoTiempoReal;
  datos: Record<string, unknown>;
}

export interface EventoTiempoReal {
  id: string;
  evento: TipoEventoTiempoReal;
  datos: Record<string, unknown>;
  recibidoEn: string;
}
