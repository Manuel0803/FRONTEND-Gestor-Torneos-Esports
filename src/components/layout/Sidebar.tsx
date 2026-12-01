import { NavLink } from "react-router-dom";
import {
  Activity,
  Calendar,
  Cpu,
  FileCheck2,
  Gavel,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  ShieldAlert,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { RolUsuario } from "../../types/api";

interface NavItem {
  ruta: string;
  etiqueta: string;
  icono: typeof Trophy;
  roles?: RolUsuario[];
}

const ITEMS_NAVEGACION: NavItem[] = [
  { ruta: "/", etiqueta: "Inicio", icono: LayoutDashboard },
  { ruta: "/torneos", etiqueta: "Torneos", icono: Trophy },
  { ruta: "/simulacion", etiqueta: "Simulación 1024", icono: Cpu, roles: ["ORGANIZADOR"] },
  {
    ruta: "/simulador",
    etiqueta: "Fail-Closed",
    icono: ShieldAlert,
    roles: ["ORGANIZADOR", "CAPITAN"],
  },
  {
    ruta: "/jugadores",
    etiqueta: "Identidad y Sanciones",
    icono: Users,
    roles: ["ORGANIZADOR", "ARBITRO"],
  },
  { ruta: "/disputas", etiqueta: "Disputas", icono: Gavel, roles: ["ARBITRO"] },
  {
    ruta: "/evidencias",
    etiqueta: "Evidencias",
    icono: FileCheck2,
    roles: ["ARBITRO", "CAPITAN", "ORGANIZADOR"],
  },
  { ruta: "/equipos", etiqueta: "Equipos", icono: Users, roles: ["CAPITAN"] },
  { ruta: "/agenda", etiqueta: "Mi Agenda", icono: Calendar, roles: ["JUGADOR", "CAPITAN"] },
  { ruta: "/eventos", etiqueta: "Eventos en vivo", icono: Radio },
];

interface SidebarProps {
  colapsada: boolean;
  alAlternarColapsar: () => void;
  movilAbierta: boolean;
  alCerrarMovil: () => void;
}

export function Sidebar({
  colapsada,
  alAlternarColapsar,
  movilAbierta,
  alCerrarMovil,
}: SidebarProps) {
  const { usuario } = useAuth();

  const itemsVisibles = ITEMS_NAVEGACION.filter((item) => {
    if (!item.roles) return true;
    return usuario ? item.roles.includes(usuario.rol) : false;
  });

  const contenido = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
            <Activity className="h-4 w-4" strokeWidth={1.5} />
          </div>
          {!colapsada && (
            <span className="truncate text-sm font-semibold tracking-tight text-foreground">
              Torneos Esports
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={alAlternarColapsar}
          aria-label={colapsada ? "Expandir barra lateral" : "Colapsar barra lateral"}
          className="hidden h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-hover hover:text-foreground lg:flex"
        >
          {colapsada ? (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
        <button
          type="button"
          onClick={alCerrarMovil}
          aria-label="Cerrar menú"
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-hover hover:text-foreground lg:hidden"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <nav aria-label="Navegación principal" className="flex-1 space-y-1 p-3">
        {itemsVisibles.map((item) => {
          const Icono = item.icono;
          return (
            <NavLink
              key={item.ruta}
              to={item.ruta}
              end={item.ruta === "/"}
              onClick={alCerrarMovil}
              title={colapsada ? item.etiqueta : undefined}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent-soft text-accent border border-accent/30"
                    : "text-muted hover:bg-surface-hover hover:text-foreground border border-transparent"
                }`
              }
            >
              <Icono className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              {!colapsada && <span className="truncate">{item.etiqueta}</span>}
            </NavLink>
          );
        })}
      </nav>

      {!colapsada && (
        <div className="border-t border-border p-4 text-[11px] text-faint">
          <p>Express :3000 · Django :8000</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`glass fixed inset-y-0 left-0 z-30 hidden transition-all duration-200 lg:block ${
          colapsada ? "w-[72px]" : "w-64"
        }`}
      >
        {contenido}
      </aside>

      {movilAbierta && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={alCerrarMovil}
        >
          <aside
            className="glass-strong h-full w-64"
            onClick={(e) => e.stopPropagation()}
          >
            {contenido}
          </aside>
        </div>
      )}
    </>
  );
}
