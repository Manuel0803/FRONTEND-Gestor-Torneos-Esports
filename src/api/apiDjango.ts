import {
  normalizarErrorRespuesta,
  notificarUnauthorized,
  obtenerToken,
} from "./errors";

const BASE_URL = (import.meta.env.VITE_DJANGO_URL as string | undefined) ?? "http://localhost:8000";

interface DjangoRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function djangoRequest<T>(
  path: string,
  options: DjangoRequestOptions = {}
): Promise<T> {
  const { body, headers: customHeaders, ...rest } = options;
  const method = (rest.method ?? "GET").toUpperCase();
  const headers = new Headers(customHeaders);
  const esFormData = body instanceof FormData;

  if (body !== undefined && !esFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = obtenerToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    method,
    headers,
    body: body === undefined ? undefined : esFormData ? body : JSON.stringify(body),
  });

  if (res.status === 401) {
    notificarUnauthorized();
  }

  if (!res.ok) {
    throw await normalizarErrorRespuesta(res, "Django");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const apiDjango = {
  baseUrl: BASE_URL,
  get: <T>(path: string, options?: DjangoRequestOptions) =>
    djangoRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: DjangoRequestOptions) =>
    djangoRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: DjangoRequestOptions) =>
    djangoRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: DjangoRequestOptions) =>
    djangoRequest<T>(path, { ...options, method: "DELETE" }),
};
