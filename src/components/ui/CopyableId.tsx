import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { truncarId } from "../../lib/formatters";

interface CopyableIdProps {
  valor: string;
  truncar?: boolean;
}

export function CopyableId({ valor, truncar = true }: CopyableIdProps) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copiar}
      title={valor}
      aria-label={`Copiar ${valor}`}
      className="inline-flex items-center gap-1 rounded-sm bg-surface-strong px-1.5 py-0.5 font-mono text-[11px] text-foreground transition-colors hover:bg-surface-hover"
    >
      <span>{truncar ? truncarId(valor) : valor}</span>
      {copiado ? (
        <Check className="h-3 w-3 text-success" strokeWidth={1.5} />
      ) : (
        <Copy className="h-3 w-3 text-muted" strokeWidth={1.5} />
      )}
    </button>
  );
}
