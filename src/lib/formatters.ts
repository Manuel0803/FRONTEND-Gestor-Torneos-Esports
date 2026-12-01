export function truncarId(id: string, inicio = 6, fin = 4): string {
  if (id.length <= inicio + fin + 1) return id;
  return `${id.slice(0, inicio)}…${id.slice(-fin)}`;
}

export function formatearMs(ms: number | undefined): string {
  if (ms === undefined || Number.isNaN(ms)) return "—";
  if (ms < 1) return `${ms.toFixed(2)} ms`;
  return `${Math.round(ms)} ms`;
}

export function formatearFecha(iso?: string): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(fecha);
}

export function formatearBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatearHora(iso?: string): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(fecha);
}

export function formatearHoraRelativa(iso: string, ahoraMs: number): string {
  const fechaMs = new Date(iso).getTime();
  if (Number.isNaN(fechaMs)) return iso;
  const diffSeg = Math.max(0, Math.floor((ahoraMs - fechaMs) / 1000));
  if (diffSeg < 5) return "recién";
  if (diffSeg < 60) return `hace ${diffSeg} s`;
  const diffMin = Math.floor(diffSeg / 60);
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHoras = Math.floor(diffMin / 60);
  return `hace ${diffHoras} h`;
}
