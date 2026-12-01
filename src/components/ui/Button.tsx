import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariante = "primary" | "secondary" | "ghost" | "danger";
type ButtonTamano = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: ButtonVariante;
  tamano?: ButtonTamano;
  cargando?: boolean;
  icono?: ReactNode;
}

const CLASES_VARIANTE: Record<ButtonVariante, string> = {
  primary:
    "bg-accent text-white hover:brightness-110 border border-accent/60 shadow-glass",
  secondary:
    "glass text-foreground hover:bg-surface-hover hover:border-border-strong",
  ghost:
    "bg-transparent text-muted hover:text-foreground hover:bg-surface border border-transparent",
  danger:
    "bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25",
};

const CLASES_TAMANO: Record<ButtonTamano, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

export function Button({
  variante = "secondary",
  tamano = "md",
  cargando = false,
  icono,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || cargando}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${CLASES_VARIANTE[variante]} ${CLASES_TAMANO[tamano]} ${className}`}
      {...rest}
    >
      {cargando ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : icono}
      {children}
    </button>
  );
}
