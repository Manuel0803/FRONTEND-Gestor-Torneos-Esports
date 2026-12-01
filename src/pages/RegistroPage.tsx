import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import type { RolUsuario } from "../types/api";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input, Select } from "../components/ui/Input";
import { ServiceBadge } from "../components/ui/Badge";

const esquemaRegistro = z.object({
  nombre: z.string().min(2, "Ingresá tu nombre (mínimo 2 caracteres)"),
  email: z.string().email("Ingresá un email válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  rol: z.enum(["ORGANIZADOR", "ARBITRO", "CAPITAN", "JUGADOR"]),
});

const OPCIONES_ROL = [
  { value: "JUGADOR", label: "Jugador" },
  { value: "CAPITAN", label: "Capitán" },
  { value: "ARBITRO", label: "Árbitro" },
  { value: "ORGANIZADOR", label: "Organizador" },
];

export function RegistroPage() {
  const navigate = useNavigate();
  const { registrarUsuario } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<RolUsuario>("JUGADOR");
  const [errores, setErrores] = useState<
    Partial<Record<"nombre" | "email" | "password" | "rol", string>>
  >({});
  const [enviando, setEnviando] = useState(false);

  const manejarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const resultado = esquemaRegistro.safeParse({ nombre, email, password, rol });
    if (!resultado.success) {
      const nuevos: Partial<Record<"nombre" | "email" | "password" | "rol", string>> = {};
      for (const issue of resultado.error.issues) {
        const campo = issue.path[0] as "nombre" | "email" | "password" | "rol";
        nuevos[campo] = issue.message;
      }
      setErrores(nuevos);
      return;
    }
    setErrores({});
    setEnviando(true);
    try {
      await registrarUsuario(resultado.data);
      mostrarExito("Cuenta creada", "Sesión iniciada correctamente");
      navigate("/");
    } catch (err) {
      mostrarError(err, "Express");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="animate-page mx-auto max-w-md py-4">
      <Card
        titulo="Crear cuenta"
        descripcion="Registro de nuevo usuario en Express."
        acciones={<ServiceBadge origen="Express" />}
      >
        <form onSubmit={(e) => void manejarSubmit(e)} className="space-y-4" noValidate>
          <Input
            etiqueta="Nombre"
            placeholder="Ej. Alex García"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            error={errores.nombre}
          />
          <Input
            etiqueta="Email"
            type="email"
            autoComplete="email"
            placeholder="usuario@torneos.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errores.email}
          />
          <Input
            etiqueta="Contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errores.password}
          />
          <Select
            etiqueta="Rol"
            opciones={OPCIONES_ROL}
            value={rol}
            onChange={(e) => setRol(e.target.value as RolUsuario)}
            error={errores.rol}
          />
          <Button
            type="submit"
            variante="primary"
            cargando={enviando}
            icono={<UserPlus className="h-4 w-4" strokeWidth={1.5} />}
            className="w-full"
          >
            Registrarse
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="text-accent hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </Card>
    </div>
  );
}
