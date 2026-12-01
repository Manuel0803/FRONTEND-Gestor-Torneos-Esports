export function generarClaveIdempotencia(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

const PREFIJOS_IDEMPOTENTES = ["/torneos", "/equipos", "/partidos"];

export function requiereIdempotencia(method: string, path: string): boolean {
  if (method.toUpperCase() !== "POST") return false;
  return PREFIJOS_IDEMPOTENTES.some((prefijo) => path.startsWith(prefijo));
}
