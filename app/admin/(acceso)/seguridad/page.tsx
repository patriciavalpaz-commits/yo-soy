import { notFound, redirect } from "next/navigation";
import { estadoAdmin } from "@/lib/admin/acceso";
import { ActivarCodigo } from "./ActivarCodigo";

// Primera vez: la dueña conecta una app de códigos (Google Authenticator, etc.) a su cuenta.
export default async function Seguridad() {
  const r = await estadoAdmin();
  if (r.estado === "sin_sesion") redirect("/entrar?volver=/admin");
  if (r.estado === "no_admin") notFound();
  if (r.estado === "falta_codigo") redirect("/admin/verificar");
  if (r.estado === "ok") redirect("/admin");
  return <ActivarCodigo />;
}
