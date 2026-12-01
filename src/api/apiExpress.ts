import { generarClaveIdempotencia, requiereIdempotencia } from "../lib/idempotency";
import {
  normalizarErrorRespuesta,
  notificarUnauthorized,
  obtenerToken,
} from "./errors";

const BASE_URL = (import.meta.env.VITE_EXPRESS_URL as string | undefined) ?? "http://localhost:3000";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  idempotencyKey?: string;
}

export async function expressRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers: customHeaders, idempotencyKey, ...rest } = options;
  const method = (rest.method ?? "GET").toUpperCase();
  const headers = new Headers(customHeaders);

  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = obtenerToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (requiereIdempotencia(method, path)) {
    headers.set("Idempotency-Key", idempotencyKey ?? generarClaveIdempotencia());
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    notificarUnauthorized();
  }

  if (!res.ok) {
    throw await normalizarErrorRespuesta(res, "Express");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const apiExpress = {
  get: <T>(path: string, options?: RequestOptions) =>
    expressRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    expressRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    expressRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    expressRequest<T>(path, { ...options, method: "DELETE" }),
};
