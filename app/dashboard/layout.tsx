import { usuariActual } from "@/lib/admin";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { METADADES_PRIVADA } from "@/lib/seo";

// El gestor no s'ha d'indexar.
export const metadata = METADADES_PRIVADA;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Rellegit de la base de dades: un compte desactivat no hi entra encara que tingui sessió.
  if (!(await usuariActual())) redirect("/login");
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50">{children}</main>
    </div>
  );
}
