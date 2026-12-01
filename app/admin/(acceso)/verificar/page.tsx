import { notFound, redirect } from "next/navigation";
import { estadoAdmin } from "@/lib/admin/acceso";
import { PedirCodigo } from "./PedirCodigo";

// Cada vez que la dueña abre una sesión nueva: el código de 6 números de su app de seguridad.
export default async function Verificar() {
  const r = await estadoAdmin();
  if (r.estado === "sin_sesion") redirect("/entrar?volver=/admin");
  if (r.estado === "no_admin") notFound();
  if (r.estado === "sin_factor") redirect("/admin/seguridad");
  if (r.estado === "ok") redirect("/admin");
  return <PedirCodigo />;
}
