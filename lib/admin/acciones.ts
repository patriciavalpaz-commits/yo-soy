"use server";

// Acciones del panel. CADA una vuelve a verificar en el servidor que es la administradora con su código (aal2),
// valida la entrada, deja registro en admin_acciones y nunca toca un plan PAGADO (eso lo maneja Hotmart).
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { adminAutorizada, auditar } from "./acceso";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type Resultado = { ok: true; mensaje: string } | { ok: false; mensaje: string };

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NO_AUTORIZADA: Resultado = { ok: false, mensaje: "Tu sesión del panel venció. Recarga la página y vuelve a entrar con tu código." };
const SIN_CONFIG: Resultado = { ok: false, mensaje: "Falta la configuración del servidor. Avísame para revisarlo." };
const DIA = 86_400_000;

const texto = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const sitio = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://yosoycondios.com";

/** Envía el correo de acceso (enlace + código) con la plantilla de Yo Soy, sin crear cuentas nuevas. */
async function enviarAcceso(correo: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return false;
  const publico = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await publico.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: false, emailRedirectTo: `${sitio()}/auth/callback` } });
  if (error) console.warn("[admin] no se pudo enviar el acceso", error.status);
  return !error;
}

async function darCortesiaInterna(userId: string, dias: number, nota: string | null): Promise<Resultado> {
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const { data: actual, error } = await admin.from("suscripciones").select("estado, vence").eq("user_id", userId).maybeSingle<{ estado: string; vence: string | null }>();
  if (error) return { ok: false, mensaje: "No pudimos revisar su plan. Inténtalo de nuevo." };
  const vigente = actual?.vence ? new Date(actual.vence) > new Date() : false;
  if (actual && ["activa", "prueba", "atrasada"].includes(actual.estado)) return { ok: false, mensaje: "Ella ya tiene un plan pagado o en prueba con Hotmart. No hace falta regalarle acceso." };
  if (actual?.estado === "cancelada" && vigente) return { ok: false, mensaje: "Ella canceló pero aún tiene acceso pagado vigente. Espera a que venza." };
  const vence = new Date(Date.now() + dias * DIA).toISOString();
  const { error: e2 } = await admin
    .from("suscripciones")
    .upsert({ user_id: userId, estado: "cortesia", plan: null, vence, cortesia_nota: nota, actualizado: new Date().toISOString() }, { onConflict: "user_id" });
  if (e2) return { ok: false, mensaje: "No se pudo guardar el regalo. Inténtalo de nuevo." };
  return { ok: true, mensaje: `Listo: tiene acceso completo de regalo por ${dias} días.` };
}

export async function agregarClienta(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;

  const correo = texto(f, "correo", 254).toLowerCase();
  const nombre = texto(f, "nombre", 60);
  const tipo = texto(f, "tipo", 10) === "cortesia" ? "cortesia" : "gratis";
  const dias = Math.round(Number(f.get("dias") ?? 30));
  if (!CORREO.test(correo)) return { ok: false, mensaje: "Ese correo no parece válido. Revísalo (ejemplo: maria@gmail.com)." };
  if (!nombre) return { ok: false, mensaje: "Escribe su nombre para saludarla en la app." };
  if (tipo === "cortesia" && (!Number.isFinite(dias) || dias < 1 || dias > 400)) return { ok: false, mensaje: "Los días de regalo deben estar entre 1 y 400." };

  const { data: existente, error: eBuscar } = await admin.rpc("usuario_por_correo", { p_correo: correo });
  if (eBuscar) return { ok: false, mensaje: "No pudimos revisar si ya existe. Inténtalo de nuevo." };
  if (existente) return { ok: false, mensaje: "Ya existe una cuenta con ese correo. Búscala en la lista para reenviarle el acceso o darle un regalo." };

  const { data: creada, error } = await admin.auth.admin.createUser({ email: correo, email_confirm: true, user_metadata: { nombre } });
  if (error || !creada.user) return { ok: false, mensaje: "No se pudo crear la cuenta. Inténtalo de nuevo en un momento." };

  let regalo = "";
  if (tipo === "cortesia") {
    const r = await darCortesiaInterna(creada.user.id, dias, "Agregada a mano desde el panel");
    regalo = r.ok ? ` con acceso completo de regalo por ${dias} días` : " (la cuenta se creó, pero el regalo no se guardó: dáselo desde su ficha)";
  }
  const enviado = await enviarAcceso(correo);
  await auditar(yo.id, "agregar_clienta", correo, { tipo, dias: tipo === "cortesia" ? dias : null, correo_enviado: enviado });
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    mensaje: enviado
      ? `Listo: ${nombre} ya tiene su cuenta${regalo} y le enviamos su correo de acceso.`
      : `La cuenta de ${nombre} quedó creada${regalo}, pero el correo no salió. Usa "Reenviar acceso" en un minuto.`,
  };
}

export async function reenviarAcceso(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const id = texto(f, "user_id", 40);
  const { data, error } = await admin.auth.admin.getUserById(id);
  const correo = data?.user?.email;
  if (error || !correo) return { ok: false, mensaje: "No encontramos esa cuenta." };
  const enviado = await enviarAcceso(correo);
  await auditar(yo.id, "reenviar_acceso", correo, { enviado });
  return enviado
    ? { ok: true, mensaje: `Listo: le enviamos un correo nuevo a ${correo} con su enlace y su código. Pídele que revise también spam.` }
    : { ok: false, mensaje: "El correo no salió: se puede reenviar una vez por minuto. Espera un momento y vuelve a intentar." };
}

export async function darCortesia(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const id = texto(f, "user_id", 40);
  const dias = Math.round(Number(f.get("dias") ?? 30));
  const nota = texto(f, "nota", 200) || null;
  if (!Number.isFinite(dias) || dias < 1 || dias > 400) return { ok: false, mensaje: "Los días de regalo deben estar entre 1 y 400." };
  const r = await darCortesiaInterna(id, dias, nota);
  if (r.ok) {
    await auditar(yo.id, "dar_cortesia", id, { dias, nota });
    revalidatePath("/admin", "layout");
  }
  return r;
}

export async function quitarCortesia(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const id = texto(f, "user_id", 40);
  const { data, error } = await admin
    .from("suscripciones")
    .update({ estado: "vencida", vence: new Date().toISOString(), actualizado: new Date().toISOString() })
    .eq("user_id", id)
    .eq("estado", "cortesia")
    .select("user_id");
  if (error) return { ok: false, mensaje: "No se pudo quitar el regalo. Inténtalo de nuevo." };
  if (!data?.length) return { ok: false, mensaje: "Ella no tiene un regalo activo (los planes pagados se manejan en Hotmart)." };
  await auditar(yo.id, "quitar_cortesia", id);
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Listo: el acceso de regalo terminó. Conserva su cuenta gratis." };
}

const aMinor = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 && n < 10_000_000 ? Math.round(n * 100) : null;
};
const MONEDA = /^[A-Z]{3}$/;

export async function guardarCostos(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const impuestos = Number(String(f.get("impuestos_pct") ?? "").replace(",", "."));
  const hotmartPct = Number(String(f.get("hotmart_pct") ?? "").replace(",", "."));
  const fija = aMinor(f.get("hotmart_fija"));
  if (!Number.isFinite(impuestos) || impuestos < 0 || impuestos > 60) return { ok: false, mensaje: "Los impuestos deben ser un porcentaje entre 0 y 60." };
  if (!Number.isFinite(hotmartPct) || hotmartPct < 0 || hotmartPct > 50 || fija === null) return { ok: false, mensaje: "Revisa la tarifa de Hotmart: un porcentaje entre 0 y 50 y un monto fijo en dólares." };
  const { error } = await admin
    .from("costos_config")
    .update({ impuestos_pct: impuestos, hotmart_pct_estimado: hotmartPct, hotmart_fija_minor_estimada: fija, actualizado: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  await auditar(yo.id, "editar_costos", null, { impuestos, hotmartPct, fija });
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Guardado. La ganancia ya usa estos valores." };
}

export async function agregarCostoFijo(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const concepto = texto(f, "concepto", 60);
  const monto = aMinor(f.get("monto"));
  const moneda = texto(f, "moneda", 3).toUpperCase() || "USD";
  const periodicidad = texto(f, "periodicidad", 10) === "anual" ? "anual" : "mensual";
  if (!concepto || monto === null || !MONEDA.test(moneda)) return { ok: false, mensaje: "Escribe qué es (ej. Dominio) y cuánto cuesta." };
  const { error } = await admin.from("costos_fijos").insert({ concepto, monto_minor: monto, moneda, periodicidad });
  if (error) return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  await auditar(yo.id, "agregar_costo_fijo", concepto, { monto, moneda, periodicidad });
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: `Agregado: ${concepto}.` };
}

export async function borrarCostoFijo(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return { ok: false, mensaje: "No encontramos ese gasto." };
  const { error } = await admin.from("costos_fijos").delete().eq("id", id);
  if (error) return { ok: false, mensaje: "No se pudo borrar. Inténtalo de nuevo." };
  await auditar(yo.id, "borrar_costo_fijo", String(id));
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Gasto quitado." };
}

const CANALES = new Set(["afiliados", "meta_ads", "tiktok_ads", "google_ads", "organico", "email", "otro"]);

export async function agregarGasto(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const canal = texto(f, "canal", 20);
  const monto = aMinor(f.get("monto"));
  const desde = texto(f, "desde", 10);
  const hasta = texto(f, "hasta", 10);
  const nota = texto(f, "nota", 200) || null;
  const fecha = /^\d{4}-\d{2}-\d{2}$/;
  if (!CANALES.has(canal) || monto === null || !fecha.test(desde) || !fecha.test(hasta) || hasta < desde)
    return { ok: false, mensaje: "Elige el canal, escribe cuánto gastaste y las fechas (la final no puede ser antes que la inicial)." };
  const { error } = await admin.from("acquisition_spend").insert({ canal, monto_minor: monto, moneda: "USD", desde, hasta, nota });
  if (error) return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  await auditar(yo.id, "agregar_gasto", canal, { monto, desde, hasta });
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Gasto anotado." };
}

export async function borrarGasto(_: Resultado | null, f: FormData): Promise<Resultado> {
  const yo = await adminAutorizada();
  if (!yo) return NO_AUTORIZADA;
  const admin = supabaseAdmin();
  if (!admin) return SIN_CONFIG;
  const id = Number(f.get("id"));
  if (!Number.isInteger(id)) return { ok: false, mensaje: "No encontramos ese gasto." };
  const { error } = await admin.from("acquisition_spend").delete().eq("id", id);
  if (error) return { ok: false, mensaje: "No se pudo borrar. Inténtalo de nuevo." };
  await auditar(yo.id, "borrar_gasto", String(id));
  revalidatePath("/admin", "layout");
  return { ok: true, mensaje: "Gasto quitado." };
}
