import type { ReactNode } from "react";
import type { OrigenServicio } from "../../types/api";

type BadgeVariante = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "django";

interface BadgeProps {
  variante?: BadgeVariante;
  punto?: boolean;
  icono?: ReactNode;
  children: ReactNode;
}

const ESTILOS: Record<BadgeVariante, { contenedor: string; punto: string }> = {
  neutral: {
    contenedor: "bg-surface-strong text-muted border-border",
    punto: "bg-muted",
  },
  accent: {
    contenedor: "bg-accent-soft text-accent border-accent/30",
    punto: "bg-accent",
  },
  success: {
    contenedor: "bg-success/15 text-success border-success/30",
    punto: "bg-success",
  },
  warning: {
    contenedor: "bg-warning/15 text-warning border-warning/30",
    punto: "bg-warning",
  },
  danger: {
    contenedor: "bg-danger/15 text-danger border-danger/30",
    punto: "bg-danger",
  },
  info: {
    contenedor: "bg-info/15 text-info border-info/30",
    punto: "bg-info",
  },
  django: {
    contenedor: "bg-django/15 text-django border-django/30",
    punto: "bg-django",
  },
};

export function Badge({
  variante = "neutral",
  punto = true,
  icono,
  children,
}: BadgeProps) {
  const estilo = ESTILOS[variante];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${estilo.contenedor}`}
    >
      {icono ?? (punto && <span className={`h-1.5 w-1.5 rounded-full ${estilo.punto}`} />)}
      {children}
    </span>
  );
}

export function ServiceBadge({ origen }: { origen: OrigenServicio }) {
  return (
    <Badge variante={origen === "Express" ? "accent" : "django"} punto>
      {origen}
    </Badge>
  );
}
