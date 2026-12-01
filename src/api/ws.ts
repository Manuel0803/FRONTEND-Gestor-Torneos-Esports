import type { EstadoConexionWs, MensajeWsEntrante } from "../types/api";

export const DJANGO_WS_URL =
  (import.meta.env.VITE_DJANGO_WS_URL as string | undefined) ??
  "ws://localhost:8000/ws/torneos/eventos/";

export interface ClienteWsCallbacks {
  alCambiarEstado: (estado: EstadoConexionWs, intentoReconexion: number) => void;
  alRecibirMensaje: (mensaje: MensajeWsEntrante) => void;
}

export interface ClienteWs {
  conectar: () => void;
  desconectar: () => void;
  enviarPing: () => boolean;
}

function esMensajeValido(valor: unknown): valor is MensajeWsEntrante {
  if (typeof valor !== "object" || valor === null) return false;
  const registro = valor as Record<string, unknown>;
  return (
    typeof registro.evento === "string" &&
    typeof registro.datos === "object" &&
    registro.datos !== null
  );
}

export function crearClienteEventosWs(
  callbacks: ClienteWsCallbacks,
  url = DJANGO_WS_URL
): ClienteWs {
  let socket: WebSocket | null = null;
  let timerReconexion: number | null = null;
  let cerradoManual = false;
  let intentos = 0;

  const limpiarTimer = () => {
    if (timerReconexion !== null) {
      window.clearTimeout(timerReconexion);
      timerReconexion = null;
    }
  };

  const abrirSocket = (esReconexion: boolean) => {
    limpiarTimer();
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      socket.close();
    }

    callbacks.alCambiarEstado(esReconexion ? "reconectando" : "conectando", intentos);

    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      programarReconexion();
      return;
    }

    socket = ws;

    ws.onopen = () => {
      if (socket !== ws) return;
      intentos = 0;
      callbacks.alCambiarEstado("conectado", 0);
    };

    ws.onmessage = (event) => {
      if (socket !== ws || typeof event.data !== "string") return;
      try {
        const parsed: unknown = JSON.parse(event.data);
        if (esMensajeValido(parsed)) {
          callbacks.alRecibirMensaje(parsed);
        }
      } catch {
        return;
      }
    };

    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      if (cerradoManual) {
        callbacks.alCambiarEstado("desconectado", 0);
        return;
      }
      programarReconexion();
    };

    ws.onerror = () => {
      if (socket !== ws) return;
      ws.close();
    };
  };

  const programarReconexion = () => {
    if (cerradoManual) return;
    intentos += 1;
    const demoraMs = Math.min(1000 * 2 ** (intentos - 1), 15000);
    callbacks.alCambiarEstado("reconectando", intentos);
    timerReconexion = window.setTimeout(() => {
      abrirSocket(true);
    }, demoraMs);
  };

  return {
    conectar: () => {
      cerradoManual = false;
      intentos = 0;
      abrirSocket(false);
    },
    desconectar: () => {
      cerradoManual = true;
      limpiarTimer();
      if (socket) {
        const actual = socket;
        socket = null;
        actual.close();
      }
      callbacks.alCambiarEstado("desconectado", 0);
    },
    enviarPing: () => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify({ tipo: "ping" }));
      return true;
    },
  };
}
