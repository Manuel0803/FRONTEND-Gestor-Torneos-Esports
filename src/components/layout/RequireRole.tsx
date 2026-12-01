import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ETIQUETA_ROL, tieneRol } from "../../lib/roles";
import type { RolUsuario } from "../../types/api";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { Skeleton } from "../ui/Skeleton";

interface RequireRoleProps {
  roles: RolUsuario[];
  children: ReactNode;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!usuario) {
    return (
      <EmptyState
        icono={<Lock className="h-5 w-5" strokeWidth={1.5} />}
        titulo="Iniciá sesión para continuar"
        descripcion="Esta sección requiere autenticación con un rol autorizado."
        accion={
          <Link to="/login">
            <Button variante="primary">Ir a iniciar sesión</Button>
          </Link>
        }
      />
    );
  }

  if (!tieneRol(usuario.rol, roles)) {
    const permitidos = roles.map((r) => ETIQUETA_ROL[r]).join(", ");
    return (
      <EmptyState
        icono={<Lock className="h-5 w-5" strokeWidth={1.5} />}
        titulo="Acceso restringido"
        descripcion={`Tu rol actual (${ETIQUETA_ROL[usuario.rol]}) no tiene acceso. Roles permitidos: ${permitidos}.`}
        accion={
          <Link to="/">
            <Button variante="secondary">Volver al inicio</Button>
          </Link>
        }
      />
    );
  }

  return <>{children}</>;
}
