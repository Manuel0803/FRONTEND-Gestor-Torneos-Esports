import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ToastContainer } from "../ui/Toast";

export function AppShell() {
  const [colapsada, setColapsada] = useState(false);
  const [movilAbierta, setMovilAbierta] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar
        colapsada={colapsada}
        alAlternarColapsar={() => setColapsada((prev) => !prev)}
        movilAbierta={movilAbierta}
        alCerrarMovil={() => setMovilAbierta(false)}
      />
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          colapsada ? "lg:pl-[72px]" : "lg:pl-64"
        }`}
      >
        <Topbar alAbrirMovil={() => setMovilAbierta(true)} />
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
