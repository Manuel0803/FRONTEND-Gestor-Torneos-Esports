import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiExpress } from "../api/apiExpress";
import {
  guardarToken,
  limpiarToken,
  obtenerToken,
  registrarOnUnauthorized,
} from "../api/errors";
import type {
  AuthRespuesta,
  LoginPayload,
  RegistroPayload,
  Usuario,
} from "../types/api";

interface AuthContextValue {
  usuario: Usuario | null;
  token: string | null;
  cargando: boolean;
  iniciarSesion: (payload: LoginPayload) => Promise<Usuario>;
  registrarUsuario: (payload: RegistroPayload) => Promise<Usuario>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extraerUsuario(data: AuthRespuesta | Usuario): Usuario | null {
  if ("rol" in data && "email" in data) return data;
  if ("usuario" in data && data.usuario) return data.usuario;
  if ("user" in data && data.user) return data.user;
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => obtenerToken());

  const cerrarSesion = useCallback(() => {
    limpiarToken();
    setToken(null);
    queryClient.removeQueries({ queryKey: ["auth", "me"] });
  }, [queryClient]);

  useEffect(() => {
    registrarOnUnauthorized(() => {
      setToken(null);
      queryClient.removeQueries({ queryKey: ["auth", "me"] });
    });
  }, [queryClient]);

  const meQuery = useQuery({
    queryKey: ["auth", "me", token],
    queryFn: async () => {
      const resp = await apiExpress.get<AuthRespuesta | Usuario>("/auth/me");
      const usuario = extraerUsuario(resp);
      if (!usuario) throw new Error("Respuesta de perfil inválida");
      return usuario;
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: 60_000,
  });

  const procesarAuthRespuesta = useCallback(
    async (resp: AuthRespuesta): Promise<Usuario> => {
      const nuevoToken = resp.token ?? resp.accessToken;
      if (!nuevoToken) {
        throw new Error("El servidor no devolvió un token JWT válido");
      }
      guardarToken(nuevoToken);
      setToken(nuevoToken);
      const usuarioDirecto = extraerUsuario(resp);
      if (usuarioDirecto) {
        queryClient.setQueryData(["auth", "me", nuevoToken], usuarioDirecto);
        return usuarioDirecto;
      }
      const perfil = await apiExpress.get<AuthRespuesta | Usuario>("/auth/me");
      const usuarioPerfil = extraerUsuario(perfil);
      if (!usuarioPerfil) {
        throw new Error("No se pudo obtener el perfil del usuario");
      }
      queryClient.setQueryData(["auth", "me", nuevoToken], usuarioPerfil);
      return usuarioPerfil;
    },
    [queryClient]
  );

  const iniciarSesion = useCallback(
    async (payload: LoginPayload): Promise<Usuario> => {
      const resp = await apiExpress.post<AuthRespuesta>("/auth/login", payload);
      return procesarAuthRespuesta(resp);
    },
    [procesarAuthRespuesta]
  );

  const registrarUsuario = useCallback(
    async (payload: RegistroPayload): Promise<Usuario> => {
      const resp = await apiExpress.post<AuthRespuesta>("/auth/registro", payload);
      return procesarAuthRespuesta(resp);
    },
    [procesarAuthRespuesta]
  );

  return (
    <AuthContext.Provider
      value={{
        usuario: token ? (meQuery.data ?? null) : null,
        token,
        cargando: Boolean(token) && meQuery.isLoading,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
