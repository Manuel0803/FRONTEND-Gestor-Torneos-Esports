import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ETIQUETA_ROL, USUARIOS_SEMILLA } from "../lib/roles";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { ServiceBadge } from "../components/ui/Badge";

const esquemaLogin = z.object({
  email: z.string().email("Ingresá un email válido"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres"),
});

export function LoginPage() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const { mostrarExito, mostrarError } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<Partial<Record<"email" | "password", string>>>({});
  const [enviando, setEnviando] = useState(false);

  const manejarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const resultado = esquemaLogin.safeParse({ email, password });
    if (!resultado.success) {
      const nuevos: Partial<Record<"email" | "password", string>> = {};
      for (const issue of resultado.error.issues) {
        const campo = issue.path[0] as "email" | "password";
        nuevos[campo] = issue.message;
      }
      setErrores(nuevos);
      return;
    }
    setErrores({});
    setEnviando(true);
    try {
      const user = await iniciarSesion(resultado.data);
      mostrarExito(`Bienvenido, ${ETIQUETA_ROL[user.rol]}`, user.email);
      navigate("/");
    } catch (err) {
      mostrarError(err, "Express");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="animate-page mx-auto max-w-md space-y-6 py-4">
      <Card
        titulo="Iniciar sesión"
        descripcion="Autenticación JWT contra la API principal."
        acciones={<ServiceBadge origen="Express" />}
      >
        <form onSubmit={(e) => void manejarSubmit(e)} className="space-y-4" noValidate>
          <Input
            etiqueta="Email"
            type="email"
            autoComplete="email"
            placeholder="organizador@torneos.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errores.email}
          />
          <Input
            etiqueta="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errores.password}
          />
          <Button
            type="submit"
            variante="primary"
            cargando={enviando}
            icono={<LogIn className="h-4 w-4" strokeWidth={1.5} />}
            className="w-full"
          >
            Ingresar
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted">
          ¿No tenés cuenta?{" "}
          <Link to="/registro" className="text-accent hover:underline">
            Registrarse
          </Link>
        </p>
      </Card>

      <Card
        titulo="Usuarios semilla (demo)"
        descripcion="Completá credenciales de prueba con un clic."
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {USUARIOS_SEMILLA.map((semilla) => (
            <button
              key={semilla.email}
              type="button"
              onClick={() => {
                setEmail(semilla.email);
                setPassword(semilla.password);
                setErrores({});
              }}
              className="rounded-md border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              <p className="text-xs font-semibold text-foreground">
                {ETIQUETA_ROL[semilla.rol]}
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                {semilla.email}
              </p>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
