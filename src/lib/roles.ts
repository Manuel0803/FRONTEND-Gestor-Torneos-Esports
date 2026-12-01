import type { RolUsuario, UsuarioSemilla } from "../types/api";

export const ETIQUETA_ROL: Record<RolUsuario, string> = {
  ORGANIZADOR: "Organizador",
  ARBITRO: "Árbitro",
  CAPITAN: "Capitán",
  JUGADOR: "Jugador",
};

export const USUARIOS_SEMILLA: UsuarioSemilla[] = [
  {
    rol: "ORGANIZADOR",
    email: "organizador@torneos.test",
    password: "pinocchio",
    descripcion: "Torneos, llaves, simulación 1024, Fail-Closed y jugadores",
  },
  {
    rol: "ARBITRO",
    email: "arbitro@torneos.test",
    password: "pinocchio",
    descripcion: "Disputas, anulaciones, sanciones Anticheat y evidencias",
  },
  {
    rol: "CAPITAN",
    email: "capitan@torneos.test",
    password: "pinocchio",
    descripcion: "Equipos, inscripciones, check-in y reportes de partido",
  },
  {
    rol: "JUGADOR",
    email: "jugador@torneos.test",
    password: "pinocchio",
    descripcion: "Agenda personal de partidos",
  },
];

export function tieneRol(rolActual: RolUsuario | null, permitidos: RolUsuario[]): boolean {
  if (!rolActual) return false;
  return permitidos.includes(rolActual);
}
