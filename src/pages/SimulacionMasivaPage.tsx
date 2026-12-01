import { SimulacionMasivaPanel } from "../features/torneos/SimulacionMasivaPanel";

export function SimulacionMasivaPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Simulación Masiva 1024
        </h1>
        <p className="mt-1 text-sm text-muted">
          Comparación de rendimiento entre cálculo en Worker Threads y ejecución sincrónica en el hilo principal.
        </p>
      </header>

      <SimulacionMasivaPanel />
    </div>
  );
}
