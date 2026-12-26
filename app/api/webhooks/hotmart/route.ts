// Webhook de Hotmart (18 §SEGURIDAD): 1) autenticidad (hottok en tiempo constante) → 2) catálogo (solo nuestro
// producto y ofertas) → 3) cuenta (por correo; si no existe se crea sin contraseña) → 4) RPC atómica con
// idempotencia + máquina de estados + ledger. Cada intento queda en webhook_log. Nunca se loguea el payload (PII).

import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { correoBienvenida, correoPagoFallido } from "@/lib/correo";
import { correoDe, detalleEconomico, hottokValido, estadoFinal, idDeEvento, traducirEvento, venceSegun, type EstadoSuscripcion, type PayloadHotmart, type Plan } from "@/lib/hotmart";


type Resultado = "aplicado" | "duplicado" | "ilegal" | "no_autorizado" | "ajeno" | "ignorado" | "error";

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secreta = process.env.SUPABASE_SECRET_KEY;
  const hottok = process.env.HOTMART_HOTTOK;
  const producto = process.env.HOTMART_PRODUCTO_ID;
  // Fail-secure: sin configuración no se procesa nada (5xx → Hotmart reintenta cuando ya esté configurado).
  if (!url || !secreta || !hottok || !producto) {
    console.error("[hotmart] falta configuración del servidor");
    return NextResponse.json({ error: "no configurado" }, { status: 503 });
  }
  const admin = createClient(url, secreta, { auth: { persistSession: false, autoRefreshToken: false } });
  const registrar = async (resultado: Resultado, eventoId?: string | null, tipo?: string) => {
    const { error } = await admin.from("webhook_log").insert({ resultado, evento_id: eventoId ?? null, tipo: tipo ?? null });
    if (error) console.error("[hotmart] no se pudo registrar el intento", error.code);
  };

  const crudo = await request.text();
  if (!hottokValido(request.headers.get("x-hotmart-hottok"), hottok)) {
    await registrar("no_autorizado");
    return NextResponse.json({ error: "no autorizado" }, { status: 401 });
  }

  let p: PayloadHotmart;
  try {
    p = JSON.parse(crudo) as PayloadHotmart;
  } catch {
    await registrar("error");
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }

  const eventoId = idDeEvento(p);
  const tipo = p.event ?? "desconocido";
  // Cambio de plan (anual ↔ mensual): no cambia el acceso, solo qué plan tiene. Si la forma no se reconoce, se
  // registra como ignorado (nunca se adivina un plan).
  if (tipo === "SWITCH_PLAN" && eventoId) {
    const actual = p.data?.plans?.find((x) => x.current);
    const clave = actual?.offer?.key ?? actual?.offer?.code ?? null;
    const nuevo: Plan | null = clave === process.env.HOTMART_OFERTA_ANUAL ? "anual" : clave === process.env.HOTMART_OFERTA_MENSUAL ? "mensual" : null;
    const correoCambio = correoDe(p);
    if (!nuevo || !correoCambio || String(p.data?.subscription?.product?.id ?? p.data?.product?.id ?? producto) !== producto) {
      await registrar("ignorado", eventoId, tipo);
      return NextResponse.json({ recibido: true, ignorado: "cambio de plan no reconocido" });
    }
    const { data: dueña } = await admin.rpc("usuario_por_correo", { p_correo: correoCambio });
    const idCambio = dueña as string | null;
    const { error: eCambio } = idCambio ? await admin.from("suscripciones").update({ plan: nuevo, actualizado: new Date().toISOString() }).eq("user_id", idCambio) : { error: null };
    await registrar(eCambio ? "error" : idCambio ? "aplicado" : "ignorado", eventoId, tipo);
    return eCambio ? NextResponse.json({ error: "procesamiento" }, { status: 500 }) : NextResponse.json({ recibido: true, plan: nuevo });
  }

  const traducido = traducirEvento(p);
  if (!traducido || !eventoId) {
    await registrar("ignorado", eventoId, tipo);
    return NextResponse.json({ recibido: true, ignorado: tipo });
  }

  // Catálogo: solo nuestro producto y nuestras ofertas.
  const productoId = String(p.data?.product?.id ?? "");
  const oferta = p.data?.purchase?.offer?.code ?? null;
  const plan: Plan | null =
    oferta && oferta === process.env.HOTMART_OFERTA_ANUAL ? "anual" : oferta && oferta === process.env.HOTMART_OFERTA_MENSUAL ? "mensual" : null;
  if (productoId !== producto || (oferta && !plan)) {
    await registrar("ajeno", eventoId, tipo);
    return NextResponse.json({ recibido: true, ignorado: "producto u oferta ajenos" });
  }

  const correo = correoDe(p);
  if (!correo) {
    await registrar("error", eventoId, tipo);
    return NextResponse.json({ error: "sin correo" }, { status: 400 });
  }

  // Cuenta: la que ya existe con ese correo, o una nueva sin contraseña (entra con enlace + código).
  const { data: existente, error: eBuscar } = await admin.rpc("usuario_por_correo", { p_correo: correo });
  if (eBuscar) {
    await registrar("error", eventoId, tipo);
    return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  }
  let userId = existente as string | null;
  if (!userId) {
    const { data: creado, error: eCrear } = await admin.auth.admin.createUser({ email: correo, email_confirm: true });
    if (eCrear || !creado.user) {
      await registrar("error", eventoId, tipo);
      return NextResponse.json({ error: "procesamiento" }, { status: 500 });
    }
    userId = creado.user.id;
  }

  // Estado ANTERIOR: decide qué correo corresponde (bienvenida solo al empezar; aviso de pago solo al primer fallo).
  const { data: previa, error: ePrevia } = await admin.from("suscripciones").select("estado").eq("user_id", userId).maybeSingle<{ estado: EstadoSuscripcion | "gratis" }>();
  if (ePrevia) {
    await registrar("error", eventoId, tipo);
    return NextResponse.json({ error: "procesamiento" }, { status: 500 });
  }
  const antes = previa?.estado ?? null;
  const nuevoEstado = estadoFinal(tipo, traducido.estado, antes);
  if (!nuevoEstado) {
    await registrar("ignorado", eventoId, tipo);
    return NextResponse.json({ recibido: true, ignorado: "compra ya registrada" });
  }

  const precio = p.data?.purchase?.price;
  const { data, error } = await admin.rpc("aplicar_evento_hotmart", {
    p_evento_id: eventoId,
    p_tipo: tipo,
    p_payload_hash: crypto.createHash("sha256").update(crudo).digest("hex"),
    p_user_id: userId,
    p_estado: nuevoEstado,
    p_plan: plan,
    p_vence: venceSegun(nuevoEstado, plan).toISOString(),
    p_transaccion: p.data?.purchase?.transaction ?? null,
    p_suscriptor: p.data?.subscription?.subscriber?.code ?? p.data?.subscriber?.code ?? null,
    p_producto: productoId,
    p_oferta: oferta,
    p_monto: typeof precio?.value === "number" ? precio.value : null,
    p_moneda: precio?.currency_value && /^[A-Z]{3}$/.test(precio.currency_value) ? precio.currency_value : null,
    p_economico: traducido.economico,
  });
  if (error) {
    console.error("[hotmart] error al aplicar", { tipo, code: error.code });
    await registrar("error", eventoId, tipo);
    return NextResponse.json({ error: "procesamiento" }, { status: 500 }); // 5xx → Hotmart reintenta
  }

  const estado = (data as { status?: string } | null)?.status;
  if (estado === "aplicado") {
    // Detalle para el panel (21/40): comisiones reales y origen. No toca acceso ni estado: si falla, el acceso ya quedó
    // bien y el panel marcará esa venta como ESTIMADA. El origen solo se escribe la primera vez (first touch).
    const d = detalleEconomico(p);
    const transaccion = p.data?.purchase?.transaction;
    if (traducido.economico && transaccion) {
      const { error: eDetalle } = await admin
        .from("transacciones")
        .update({
          monto_minor: d.montoMinor,
          comision_hotmart_minor: d.comisionHotmartMinor,
          comision_afiliado_minor: d.comisionAfiliadoMinor,
          neto_minor: d.netoMinor,
          afiliado: d.afiliado,
        })
        .eq("transaccion", transaccion)
        .eq("tipo", traducido.economico);
      if (eDetalle) console.error("[hotmart] no se guardó el detalle económico", eDetalle.code);
    }
    if (d.origen) {
      const { error: eOrigen } = await admin.from("suscripciones").update({ origen: d.origen }).eq("user_id", userId).is("origen", null);
      if (eOrigen) console.error("[hotmart] no se guardó el origen", eOrigen.code);
    }
    // Correos (18/58). Un fallo de correo no deshace el acceso ni el pago: solo queda registrado.
    const conPlan = new Set(["prueba", "activa", "atrasada"]);
    if (nuevoEstado === "prueba" && antes !== "prueba") await correoBienvenida(correo, plan, true, eventoId);
    else if (nuevoEstado === "activa" && !conPlan.has(antes ?? "")) await correoBienvenida(correo, plan, false, eventoId);
    else if (nuevoEstado === "atrasada" && antes !== "atrasada") await correoPagoFallido(correo, eventoId);
  }
  await registrar(estado === "duplicado" ? "duplicado" : estado === "ilegal" ? "ilegal" : "aplicado", eventoId, tipo);
  return NextResponse.json({ recibido: true, resultado: estado ?? "aplicado" });
}
