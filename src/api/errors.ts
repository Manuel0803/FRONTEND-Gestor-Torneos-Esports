import type {
  ApiErrorNormalizado,
  DjangoErrorBody,
  OrigenServicio,
  ProblemDetails,
} from "../types/api";

export class ApiClientError extends Error {
  readonly normalizado: ApiErrorNormalizado;

  constructor(normalizado: ApiErrorNormalizado) {
    super(normalizado.detalle);
    this.name = "ApiClientError";
    this.normalizado = normalizado;
  }
}

export const STORAGE_TOKEN_KEY = "esports_jwt";

export function obtenerToken(): string | null {
  return sessionStorage.getItem(STORAGE_TOKEN_KEY);
}

export function guardarToken(token: string): void {
  sessionStorage.setItem(STORAGE_TOKEN_KEY, token);
}

export function limpiarToken(): void {
  sessionStorage.removeItem(STORAGE_TOKEN_KEY);
}

let onUnauthorizedCallback: (() => void) | null = null;

export function registrarOnUnauthorized(cb: () => void): void {
  onUnauthorizedCallback = cb;
}

export function notificarUnauthorized(): void {
  limpiarToken();
  if (onUnauthorizedCallback) {
    onUnauthorizedCallback();
  }
}

export async function normalizarErrorRespuesta(
  res: Response,
  origen: OrigenServicio
): Promise<ApiClientError> {
  let titulo = `Error ${res.status}`;
  let detalle = res.statusText || "Solicitud rechazada por el servidor";
  let correlationId =
    res.headers.get("x-correlation-id") ?? res.headers.get("X-Correlation-Id") ?? undefined;

  try {
    const body = (await res.json()) as ProblemDetails & DjangoErrorBody;
    if (origen === "Express") {
      if (body.title) titulo = body.title;
      if (body.detail) detalle = body.detail;
      if (body.correlationId) correlationId = body.correlationId;
    } else {
      if (body.error) titulo = body.error;
      if (body.detail) detalle = body.detail;
      else if (body.message) detalle = body.message;
    }
  } catch {
    if (res.status === 503) {
      titulo = "Servicio no disponible";
      detalle = "El servicio externo no respondió a tiempo.";
    }
  }

  return new ApiClientError({
    origen,
    status: res.status,
    titulo,
    detalle,
    correlationId,
  });
}

export function normalizarErrorDesconocido(
  err: unknown,
  origenPorDefecto: OrigenServicio = "Express"
): ApiErrorNormalizado {
  if (err instanceof ApiClientError) return err.normalizado;
  if (err instanceof Error) {
    return {
      origen: origenPorDefecto,
      status: 0,
      titulo: "Error de conexión",
      detalle: err.message || "No se pudo conectar con el servidor",
    };
  }
  return {
    origen: origenPorDefecto,
    status: 0,
    titulo: "Error inesperado",
    detalle: "Ocurrió un error desconocido al procesar la solicitud.",
  };
}
