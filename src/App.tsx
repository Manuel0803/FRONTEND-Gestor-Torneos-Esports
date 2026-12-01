import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { AppShell } from "./components/layout/AppShell";
import { RequireRole } from "./components/layout/RequireRole";
import { InicioPage } from "./pages/InicioPage";
import { LoginPage } from "./pages/LoginPage";
import { RegistroPage } from "./pages/RegistroPage";
import { TorneosPage } from "./pages/TorneosPage";
import { LlavePublicaPage } from "./pages/LlavePublicaPage";
import { SimulacionMasivaPage } from "./pages/SimulacionMasivaPage";
import { EquiposPage } from "./pages/EquiposPage";
import { AgendaPage } from "./pages/AgendaPage";
import { JugadoresPage } from "./pages/JugadoresPage";
import { EvidenciasPage } from "./pages/EvidenciasPage";
import { DisputasPage } from "./pages/DisputasPage";
import { SimuladorPage } from "./pages/SimuladorPage";
import { EventosPage } from "./pages/EventosPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<InicioPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/registro" element={<RegistroPage />} />
                <Route path="/torneos" element={<TorneosPage />} />
                <Route path="/torneos/:id" element={<LlavePublicaPage />} />
                <Route
                  path="/simulacion"
                  element={
                    <RequireRole roles={["ORGANIZADOR"]}>
                      <SimulacionMasivaPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/equipos"
                  element={
                    <RequireRole roles={["CAPITAN"]}>
                      <EquiposPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/agenda"
                  element={
                    <RequireRole roles={["JUGADOR", "CAPITAN"]}>
                      <AgendaPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/jugadores"
                  element={
                    <RequireRole roles={["ORGANIZADOR", "ARBITRO"]}>
                      <JugadoresPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/disputas"
                  element={
                    <RequireRole roles={["ARBITRO"]}>
                      <DisputasPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/evidencias"
                  element={
                    <RequireRole roles={["ARBITRO", "CAPITAN", "ORGANIZADOR"]}>
                      <EvidenciasPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/simulador"
                  element={
                    <RequireRole roles={["ORGANIZADOR", "CAPITAN"]}>
                      <SimuladorPage />
                    </RequireRole>
                  }
                />
                <Route path="/eventos" element={<EventosPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
