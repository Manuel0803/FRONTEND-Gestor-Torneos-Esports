import type { ReactNode } from "react";

interface EmptyStateProps {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}

export function EmptyState({ icono, titulo, descripcion, accion }: EmptyStateProps) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-strong text-muted">
        {icono}
      </div>
      <h3 className="text-base font-semibold text-foreground">{titulo}</h3>
      <p className="mt-1 max-w-sm text-xs text-muted">{descripcion}</p>
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}
