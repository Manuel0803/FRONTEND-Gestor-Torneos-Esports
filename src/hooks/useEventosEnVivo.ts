import { useCallback, useEffect, useRef, useState } from "react";
import { crearClienteEventosWs, type ClienteWs } from "../api/ws";
import { generarClaveIdempotencia } from "../lib/idempotency";
import type { EstadoConexionWs, EventoTiempoReal } from "../types/api";

const MAX_EVENTOS = 50;

export function useEventosEnVivo() {
  const [estado, setEstado] = useState<EstadoConexionWs>("conectando");
  const [intentoReconexion, setIntentoReconexion] = useState(0);
  const [eventos, setEventos] = useState<EventoTiempoReal[]>([]);
  const [ultimoPongEn, setUltimoPongEn] = useState<string | null>(null);
  const clienteRef = useRef<ClienteWs | null>(null);

  useEffect(() => {
    const cliente = crearClienteEventosWs({
      alCambiarEstado: (nuevoEstado, intento) => {
        setEstado(nuevoEstado);
        setIntentoReconexion(intento);
      },
      alRecibirMensaje: (mensaje) => {
        const ahora = new Date().toISOString();
        if (mensaje.evento === "pong") {
          setUltimoPongEn(ahora);
          return;
        }
        const nuevoEvento: EventoTiempoReal = {
          id: generarClaveIdempotencia(),
          evento: mensaje.evento,
          datos: mensaje.datos,
          recibidoEn: ahora,
        };
        setEventos((prev) => [nuevoEvento, ...prev].slice(0, MAX_EVENTOS));
      },
    });

    clienteRef.current = cliente;
    cliente.conectar();

    return () => {
      cliente.desconectar();
      clienteRef.current = null;
    };
  }, []);

  const reconectar = useCallback(() => {
    clienteRef.current?.conectar();
  }, []);

  const desconectar = useCallback(() => {
    clienteRef.current?.desconectar();
  }, []);

  const enviarPing = useCallback(() => {
    return clienteRef.current?.enviarPing() ?? false;
  }, []);

  const limpiar = useCallback(() => {
    setEventos([]);
  }, []);

  return {
    estado,
    intentoReconexion,
    eventos,
    ultimoPongEn,
    reconectar,
    desconectar,
    enviarPing,
    limpiar,
  };
}
