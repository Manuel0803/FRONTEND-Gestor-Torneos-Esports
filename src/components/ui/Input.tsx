import { forwardRef, useId, type InputHTMLAttributes, type SelectHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
  ayuda?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { etiqueta, ayuda, error, id, className = "", ...rest },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descripcionId = `${inputId}-desc`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-muted">
        {etiqueta}
      </label>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={ayuda || error ? descripcionId : undefined}
        className={`h-10 rounded-md border bg-surface px-3 text-sm text-foreground placeholder:text-faint transition-colors focus:border-accent focus:outline-none ${
          error ? "border-danger" : "border-border hover:border-border-strong"
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p id={descripcionId} className="text-xs text-danger">
          {error}
        </p>
      ) : ayuda ? (
        <p id={descripcionId} className="text-xs text-faint">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
});

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  etiqueta: string;
  opciones: SelectOption[];
  error?: string;
}

export function Select({
  etiqueta,
  opciones,
  error,
  id,
  className = "",
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = `${selectId}-err`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-xs font-medium text-muted">
        {etiqueta}
      </label>
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-10 rounded-md border bg-[#0f131f] px-3 text-sm text-foreground transition-colors focus:border-accent focus:outline-none ${
          error ? "border-danger" : "border-border hover:border-border-strong"
        } ${className}`}
        {...rest}
      >
        {opciones.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
