import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { normalizarErrorDesconocido } from "../api/errors";
import type { OrigenServicio } from "../types/api";

export type ToastVariante = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  variante: ToastVariante;
  titulo: string;
  detalle?: string;
  correlationId?: string;
  origen?: OrigenServicio;
}

interface ToastContextValue {
  toasts: ToastItem[];
  mostrarToast: (toast: Omit<ToastItem, "id">) => void;
  mostrarExito: (titulo: string, detalle?: string) => void;
  mostrarError: (error: unknown, origen?: OrigenServicio) => void;
  cerrarToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const cerrarToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const mostrarToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      if (toast.variante !== "error") {
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, 5000);
      }
    },
    []
  );

  const mostrarExito = useCallback(
    (titulo: string, detalle?: string) => {
      mostrarToast({ variante: "success", titulo, detalle });
    },
    [mostrarToast]
  );

  const mostrarError = useCallback(
    (error: unknown, origen: OrigenServicio = "Express") => {
      const norm = normalizarErrorDesconocido(error, origen);
      mostrarToast({
        variante: "error",
        titulo: norm.titulo,
        detalle: norm.detalle,
        correlationId: norm.correlationId,
        origen: norm.origen,
      });
    },
    [mostrarToast]
  );

  return (
    <ToastContext.Provider
      value={{ toasts, mostrarToast, mostrarExito, mostrarError, cerrarToast }}
    >
      {children}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }
  return ctx;
}
