import type { ReactNode } from "react";

interface CardProps {
  titulo?: string;
  descripcion?: string;
  acciones?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({
  titulo,
  descripcion,
  acciones,
  children,
  className = "",
}: CardProps) {
  return (
    <section className={`glass rounded-lg p-6 ${className}`}>
      {(titulo || descripcion || acciones) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {titulo && (
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {titulo}
              </h2>
            )}
            {descripcion && <p className="mt-1 text-xs text-muted">{descripcion}</p>}
          </div>
          {acciones && <div className="flex items-center gap-2">{acciones}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
