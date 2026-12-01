// Guardia del panel (09/26/61): admin = sesión verificada en el servidor + fila en `admins` + segundo factor (aal2).
// Se llama en CADA página y CADA acción del panel. Ocultar la ruta no protege nada (IDOR): esto sí.
import "server-only";
import { notFound, redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";

export type EstadoAdmin =
  | { estado: "sin_sesion" }
  | { estado: "no_admin" }
  | { estado: "sin_factor"; user: User }
  | { estado: "falta_codigo"; user: User }
  | { estado: "ok"; user: User };

export async function estadoAdmin(): Promise<EstadoAdmin> {
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser(); // valida el token contra Supabase (nunca confiar en la cookie sin validar)
  if (!user) return { estado: "sin_sesion" };

  const admin = supabaseAdmin();
  if (!admin) return { estado: "no_admin" }; // fail-secure: sin configuración no hay panel
  const { data: fila, error } = await admin.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error || !fila) return { estado: "no_admin" };

  const { data: nivel, error: eNivel } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (eNivel || !nivel) return { estado: "falta_codigo", user };
  if (nivel.nextLevel !== "aal2") return { estado: "sin_factor", user };
  if (nivel.currentLevel !== "aal2") return { estado: "falta_codigo", user };
  return { estado: "ok", user };
}

/** Para páginas del panel: solo continúa si es la administradora con su código verificado. */
export async function requerirAdmin(): Promise<User> {
  const r = await estadoAdmin();
  switch (r.estado) {
    case "sin_sesion":
      redirect("/entrar?volver=/admin");
    case "no_admin":
      notFound(); // a una clienta el panel le "no existe": ni siquiera confirma que hay algo aquí
    case "sin_factor":
      redirect("/admin/seguridad");
    case "falta_codigo":
      redirect("/admin/verificar");
    case "ok":
      return r.user;
  }
}

/** Para acciones (server actions): nunca redirige; devuelve null si no está autorizada. */
export async function adminAutorizada(): Promise<User | null> {
  const r = await estadoAdmin();
  return r.estado === "ok" ? r.user : null;
}

export type AccionAdmin =
  | "agregar_clienta"
  | "reenviar_acceso"
  | "dar_cortesia"
  | "quitar_cortesia"
  | "editar_costos"
  | "agregar_costo_fijo"
  | "borrar_costo_fijo"
  | "agregar_gasto"
  | "borrar_gasto";

export async function auditar(adminId: string, accion: AccionAdmin, objetivo: string | null, detalle: Record<string, unknown> = {}): Promise<void> {
  const admin = supabaseAdmin();
  if (!admin) return;
  const { error } = await admin.from("admin_acciones").insert({ admin_id: adminId, accion, objetivo, detalle });
  if (error) console.error("[admin] no se pudo registrar la acción", error.code);
}
