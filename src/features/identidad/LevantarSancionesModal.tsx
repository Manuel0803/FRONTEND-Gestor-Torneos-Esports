import { AlertTriangle } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { useLevantarSanciones } from "../../hooks/useJugadores";
import { useToast } from "../../context/ToastContext";
import type { Jugador } from "../../types/api";

interface LevantarSancionesModalProps {
  jugador: Jugador | null;
  alCerrar: () => void;
}

export function LevantarSancionesModal({ jugador, alCerrar }: LevantarSancionesModalProps) {
  const levantar = useLevantarSanciones();
  const { mostrarExito, mostrarError } = useToast();

  const confirmar = async () => {
    if (!jugador) return;
    try {
      const res = await levantar.mutateAsync(jugador.id);
      mostrarExito(
        "Sanciones levantadas",
        `Se desactivaron ${res.sancionesLevantadas} sanción(es) de ${jugador.gamerTag}.`
      );
      alCerrar();
    } catch (err) {
      mostrarError(err, "Django");
    }
  };

  return (
    <Modal
      abierto={Boolean(jugador)}
      alCerrar={alCerrar}
      titulo="Levantar sanciones Anticheat"
      descripcion="Esta acción desactiva todas las sanciones activas del jugador y notifica a Express."
    >
      {jugador && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
            <p>
              Confirmá que deseás rehabilitar a{" "}
              <strong className="font-semibold text-foreground">{jugador.gamerTag}</strong>. Volverá
              a pasar la validación de identidad en Express si su cuenta está verificada.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted">
              Sanciones activas ({jugador.sancionesActivas.length})
            </p>
            <ul className="space-y-1.5">
              {jugador.sancionesActivas.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs"
                >
                  <span className="truncate text-foreground">{s.motivo}</span>
                  <Badge variante="danger" punto={false}>
                    {s.severidad}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variante="ghost" onClick={alCerrar} disabled={levantar.isPending}>
              Cancelar
            </Button>
            <Button type="button" variante="danger" cargando={levantar.isPending} onClick={confirmar}>
              Confirmar levantamiento
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
