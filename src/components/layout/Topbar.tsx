import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogIn, LogOut, Menu, UserRoundCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ETIQUETA_ROL, USUARIOS_SEMILLA } from "../../lib/roles";
import type { UsuarioSemilla } from "../../types/api";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { ServiceStatus } from "./ServiceStatus";

interface TopbarProps {
  alAbrirMovil: () => void;
}

export function Topbar({ alAbrirMovil }: TopbarProps) {
  const navigate = useNavigate();
  const { usuario, iniciarSesion, cerrarSesion } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const [menuDemoAbierto, setMenuDemoAbierto] = useState(false);
  const [cambiandoRol, setCambiandoRol] = useState(false);

  const seleccionarSemilla = async (semilla: UsuarioSemilla) => {
    setCambiandoRol(true);
    setMenuDemoAbierto(false);
    try {
      const user = await iniciarSesion({
        email: semilla.email,
        password: semilla.password,
      });
      mostrarExito(`Sesión iniciada como ${ETIQUETA_ROL[user.rol]}`, user.email);
      navigate("/");
    } catch (err) {
      mostrarError(err, "Express");
    } finally {
      setCambiandoRol(false);
    }
  };

  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-x-0 border-t-0 px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={alAbrirMovil}
          aria-label="Abrir menú de navegación"
          className="flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-surface-hover hover:text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <ServiceStatus />
      </div>

      <div className="flex items-center gap-2.5">
        <div className="relative">
          <Button
            variante="secondary"
            tamano="sm"
            cargando={cambiandoRol}
            onClick={() => setMenuDemoAbierto((prev) => !prev)}
            icono={<UserRoundCheck className="h-3.5 w-3.5" strokeWidth={1.5} />}
          >
            <span className="hidden sm:inline">Demo roles</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>

          {menuDemoAbierto && (
            <div
              role="menu"
              className="glass-strong absolute right-0 mt-2 w-72 rounded-lg p-2"
            >
              <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-faint">
                Acceso rápido (semilla Express)
              </p>
              {USUARIOS_SEMILLA.map((semilla) => (
                <button
                  key={semilla.email}
                  type="button"
                  role="menuitem"
                  onClick={() => void seleccionarSemilla(semilla)}
                  className="flex w-full flex-col rounded-md px-2.5 py-2 text-left transition-colors hover:bg-surface-hover"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground">
                      {ETIQUETA_ROL[semilla.rol]}
                    </span>
                    <span className="font-mono text-[10px] text-muted">
                      {semilla.email}
                    </span>
                  </div>
                  <span className="mt-0.5 text-[11px] text-faint">
                    {semilla.descripcion}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {usuario ? (
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right md:block">
              <p className="text-xs font-medium text-foreground">
                {usuario.nombre ?? usuario.email}
              </p>
              <p className="font-mono text-[11px] text-muted">{usuario.email}</p>
            </div>
            <Badge variante="accent">{ETIQUETA_ROL[usuario.rol]}</Badge>
            <Button
              variante="ghost"
              tamano="sm"
              aria-label="Cerrar sesión"
              onClick={() => {
                cerrarSesion();
                mostrarExito("Sesión cerrada");
              }}
              icono={<LogOut className="h-4 w-4" strokeWidth={1.5} />}
            />
          </div>
        ) : (
          <Link to="/login">
            <Button
              variante="primary"
              tamano="sm"
              icono={<LogIn className="h-3.5 w-3.5" strokeWidth={1.5} />}
            >
              Ingresar
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
