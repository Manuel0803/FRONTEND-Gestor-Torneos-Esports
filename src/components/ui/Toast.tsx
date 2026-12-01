import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useToast, type ToastVariante } from "../../context/ToastContext";
import { ServiceBadge } from "./Badge";
import { CopyableId } from "./CopyableId";

const ICONOS: Record<ToastVariante, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const BORDES: Record<ToastVariante, string> = {
  success: "border-success/40",
  error: "border-danger/50",
  warning: "border-warning/40",
  info: "border-info/40",
};

const COLORES_ICONO: Record<ToastVariante, string> = {
  success: "text-success",
  error: "text-danger",
  warning: "text-warning",
  info: "text-info",
};

export function ToastContainer() {
  const { toasts, cerrarToast } = useToast();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icono = ICONOS[toast.variante];
        return (
          <div
            key={toast.id}
            role={toast.variante === "error" ? "alert" : "status"}
            className={`glass-strong pointer-events-auto rounded-md border p-3.5 ${BORDES[toast.variante]}`}
          >
            <div className="flex items-start gap-3">
              <Icono
                className={`mt-0.5 h-4 w-4 shrink-0 ${COLORES_ICONO[toast.variante]}`}
                strokeWidth={1.5}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{toast.titulo}</p>
                  {toast.origen && <ServiceBadge origen={toast.origen} />}
                </div>
                {toast.detalle && (
                  <p className="mt-1 text-xs text-muted break-words">{toast.detalle}</p>
                )}
                {toast.correlationId && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-faint">
                    <span>correlationId:</span>
                    <CopyableId valor={toast.correlationId} />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => cerrarToast(toast.id)}
                aria-label="Cerrar notificación"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-surface-hover hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
