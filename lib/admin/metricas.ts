// Cálculos del panel (21/40/36). Funciones puras sobre Datos: lo que no existe se devuelve como null → la pantalla
// muestra "Sin datos". Dinero en unidad menor (centavos) y por moneda: nunca se suman monedas distintas (61 Gate 7).
import type { Datos, FilaSuscripcion, FilaTransaccion } from "./datos";

export const ZONA = "America/Bogota";
const DIA = 86_400_000;
const PRECIO_MINOR = { anual: 2499, mensual: 399 } as const; // precios de lista en USD (FICHA-MERCADO)

export const diaLocal = (d: Date | string) => new Date(d).toLocaleDateString("en-CA", { timeZone: ZONA });
export const claveMes = (d: Date | string) => diaLocal(d).slice(0, 7);
const montoMinor = (t: FilaTransaccion) => t.monto_minor ?? Math.round((t.monto ?? 0) * 100);
const esUSD = (t: FilaTransaccion) => (t.moneda ?? "USD") === "USD";
const pct = (a: number, b: number) => (b > 0 ? a / b : null);

export function nombreMes(clave: string, corto = false): string {
  const [a, m] = clave.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, 15)).toLocaleDateString("es", { month: corto ? "short" : "long", year: corto ? undefined : "numeric", timeZone: "UTC" });
}

function ultimosMeses(ahora: Date, n: number): string[] {
  const actual = claveMes(ahora);
  const [a, m] = actual.split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const f = new Date(Date.UTC(a, m - 1 - (n - 1 - i), 15));
    return `${f.getUTCFullYear()}-${String(f.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

// ─────────────────────────────── ESTADOS DE CLIENTAS ───────────────────────────────
export type GrupoEstado = "pagando" | "prueba" | "cortesia" | "cancelada" | "terminada" | "gratis";

export function grupoDe(s: FilaSuscripcion | undefined, ahora: Date): GrupoEstado {
  if (!s) return "gratis";
  const vigente = s.vence ? new Date(s.vence) > ahora : false;
  if (s.estado === "activa" || s.estado === "atrasada") return "pagando";
  if (s.estado === "prueba") return "prueba";
  if (s.estado === "cortesia") return vigente ? "cortesia" : "terminada";
  if (s.estado === "cancelada") return vigente ? "cancelada" : "terminada";
  if (s.estado === "gratis") return "gratis";
  return "terminada";
}

// ─────────────────────────────────────── VENTAS ───────────────────────────────────────
export interface ResumenVentas {
  mes: string;
  brutoMesUSD: number;
  reembolsosMesUSD: number;
  netoMesUSD: number;
  comprasMes: number;
  reembolsosMes: number;
  otrasMonedas: { moneda: string; brutoMinor: number; compras: number }[];
  mrrUSD: number;
  pagando: number;
  enPrueba: number;
  cortesia: number;
  canceladasConAcceso: number;
  terminadas: number;
  bajasVoluntariasMes: number;
  bajasInvoluntariasMes: number;
  churnMes: number | null;
  pruebasTerminadas: number;
  pruebasQuePagaron: number;
  pruebaAPago: number | null;
  historico: { mes: string; netoUSD: number }[];
  motivos: { motivo: string; veces: number }[];
}

export function ventas(d: Datos, mesElegido?: string): ResumenVentas {
  const mes = mesElegido ?? claveMes(d.ahora);
  let bruto = 0;
  let reemb = 0;
  let compras = 0;
  let nReemb = 0;
  const otras = new Map<string, { brutoMinor: number; compras: number }>();
  for (const t of d.transacciones) {
    if (claveMes(t.ocurrio) !== mes) continue;
    if (!esUSD(t)) {
      if (t.tipo === "venta") {
        const o = otras.get(t.moneda ?? "?") ?? { brutoMinor: 0, compras: 0 };
        o.brutoMinor += montoMinor(t);
        o.compras += 1;
        otras.set(t.moneda ?? "?", o);
      }
      continue;
    }
    if (t.tipo === "venta") {
      bruto += montoMinor(t);
      compras += 1;
    } else {
      reemb += montoMinor(t);
      nReemb += 1;
    }
  }

  const grupos = d.suscripciones.map((s) => ({ s, g: grupoDe(s, d.ahora) }));
  const pagando = grupos.filter((x) => x.g === "pagando");
  const mrr = pagando.reduce((t, x) => t + (x.s.plan === "anual" ? PRECIO_MINOR.anual / 12 : x.s.plan === "mensual" ? PRECIO_MINOR.mensual : 0), 0);
  const vol = d.suscripciones.filter((s) => s.estado === "cancelada" && claveMes(s.actualizado) === mes).length;
  const invol = d.suscripciones.filter((s) => s.estado === "vencida" && claveMes(s.actualizado) === mes).length;
  const base = pagando.length + vol + invol;

  const terminaron = d.suscripciones.filter((s) => s.prueba_termina && new Date(s.prueba_termina) < d.ahora);
  const pagaron = terminaron.filter((s) => s.primer_cobro);

  const [ha, hm] = mes.split("-").map(Number);
  const historico = ultimosMeses(new Date(Date.UTC(ha, hm - 1, 15)), 6).map((m) => ({
    mes: m,
    netoUSD: d.transacciones.filter((t) => esUSD(t) && claveMes(t.ocurrio) === m).reduce((s, t) => s + (t.tipo === "venta" ? montoMinor(t) : -montoMinor(t)), 0),
  }));

  const motivos = new Map<string, number>();
  for (const e of d.encuestas) motivos.set(e.motivo, (motivos.get(e.motivo) ?? 0) + 1);

  return {
    mes,
    brutoMesUSD: bruto,
    reembolsosMesUSD: reemb,
    netoMesUSD: bruto - reemb,
    comprasMes: compras,
    reembolsosMes: nReemb,
    otrasMonedas: [...otras.entries()].map(([moneda, v]) => ({ moneda, ...v })),
    mrrUSD: Math.round(mrr),
    pagando: pagando.length,
    enPrueba: grupos.filter((x) => x.g === "prueba").length,
    cortesia: grupos.filter((x) => x.g === "cortesia").length,
    canceladasConAcceso: grupos.filter((x) => x.g === "cancelada").length,
    terminadas: grupos.filter((x) => x.g === "terminada").length,
    bajasVoluntariasMes: vol,
    bajasInvoluntariasMes: invol,
    churnMes: base > 0 ? (vol + invol) / base : null,
    pruebasTerminadas: terminaron.length,
    pruebasQuePagaron: pagaron.length,
    pruebaAPago: pct(pagaron.length, terminaron.length),
    historico,
    motivos: [...motivos.entries()].map(([motivo, veces]) => ({ motivo, veces })).sort((a, b) => b.veces - a.veces),
  };
}

// ─────────────────────────────────────── GANANCIA ───────────────────────────────────────
export interface Ganancia {
  brutoUSD: number;
  reembolsosUSD: number;
  hotmartUSD: number;
  hotmartEstimado: boolean;
  afiliadosUSD: number;
  afiliadosSinDato: number;
  impuestosUSD: number;
  impuestosPct: number;
  fijosUSD: number;
  fijosEnOtraMoneda: number;
  iaUSD: number;
  gananciaUSD: number;
  margen: number | null;
  netoSegunHotmartUSD: number | null;
  estimado: boolean;
}

export function ganancia(d: Datos, mesElegido?: string): Ganancia {
  const mes = mesElegido ?? claveMes(d.ahora);
  const cfg = d.costos ?? { impuestos_pct: 0, hotmart_pct_estimado: 9.9, hotmart_fija_minor_estimada: 50, actualizado: "" };
  const delMes = d.transacciones.filter((t) => esUSD(t) && claveMes(t.ocurrio) === mes);
  const ventasMes = delMes.filter((t) => t.tipo === "venta");
  const bruto = ventasMes.reduce((s, t) => s + montoMinor(t), 0);
  const reemb = delMes.filter((t) => t.tipo !== "venta").reduce((s, t) => s + montoMinor(t), 0);

  let hotmart = 0;
  let hotmartEstimado = false;
  let afiliados = 0;
  let afiliadosSinDato = 0;
  let netoHotmart = 0;
  let netoCompleto = ventasMes.length > 0;
  for (const t of ventasMes) {
    if (t.comision_hotmart_minor !== null) hotmart += t.comision_hotmart_minor;
    else {
      hotmart += Math.round((montoMinor(t) * Number(cfg.hotmart_pct_estimado)) / 100) + cfg.hotmart_fija_minor_estimada;
      hotmartEstimado = true;
    }
    if (t.comision_afiliado_minor !== null) afiliados += t.comision_afiliado_minor;
    else if (t.afiliado) afiliadosSinDato += 1;
    if (t.neto_minor !== null) netoHotmart += t.neto_minor;
    else netoCompleto = false;
  }
  const impuestosPct = Number(cfg.impuestos_pct);
  const impuestos = Math.round(((bruto - reemb) * impuestosPct) / 100);
  let fijos = 0;
  let fijosOtra = 0;
  for (const c of d.costosFijos) {
    if (!c.activo) continue;
    if (c.moneda !== "USD") {
      fijosOtra += 1;
      continue;
    }
    fijos += c.periodicidad === "anual" ? Math.round(c.monto_minor / 12) : c.monto_minor;
  }
  const g = bruto - reemb - hotmart - afiliados - impuestos - fijos;
  return {
    brutoUSD: bruto,
    reembolsosUSD: reemb,
    hotmartUSD: hotmart,
    hotmartEstimado,
    afiliadosUSD: afiliados,
    afiliadosSinDato,
    impuestosUSD: impuestos,
    impuestosPct,
    fijosUSD: fijos,
    fijosEnOtraMoneda: fijosOtra,
    iaUSD: 0,
    gananciaUSD: g,
    margen: pct(g, bruto),
    netoSegunHotmartUSD: netoCompleto ? netoHotmart : null,
    estimado: hotmartEstimado || afiliadosSinDato > 0,
  };
}

// ─────────────────────────────────── USUARIAS Y USO ───────────────────────────────────
function actividadPorUsuaria(d: Datos): Map<string, Set<string>> {
  const m = new Map<string, Set<string>>();
  const marcar = (u: string, dia: string) => {
    const s = m.get(u) ?? new Set<string>();
    s.add(dia);
    m.set(u, s);
  };
  for (const p of d.pausas) marcar(p.user_id, p.fecha);
  for (const e of d.eventos) if (e.user_id && (e.evento === "sesion_iniciada" || e.evento === "pausa_completada" || e.evento === "app_abierta")) marcar(e.user_id, diaLocal(e.creado));
  return m;
}

const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);

export interface Retencion {
  dia: string;
  base: number;
  volvieron: number;
  tasa: number | null;
}
export interface ResumenUso {
  cuentas: number;
  activasHoy: number;
  activas7: number;
  activas30: number;
  activadas: number;
  activacion: number | null;
  retencion: Retencion[];
  pausasPorDia: { dia: string; pausas: number }[];
  pausasMes: number;
  activasMes: number;
  cuentasNuevasMes: number;
  animos: { animo: string; veces: number }[];
  embudo: { paso: string; sesiones: number }[];
  pasosOnboarding: { numero: number; paso: string; sesiones: number }[];
  hayEventos: boolean;
  ultimaActividad: Map<string, string>;
  pausasPorUsuaria: Map<string, number>;
}

export function uso(d: Datos, mesElegido?: string): ResumenUso {
  const hoy = diaLocal(d.ahora);
  const act = actividadPorUsuaria(d);
  const dentro = (dias: number) => [...act.values()].filter((s) => [...s].some((x) => diasEntre(x, hoy) < dias)).length;

  const completadas = d.pausas.filter((p) => p.completada);
  const conPausa = new Set(completadas.map((p) => p.user_id));
  const cuentas = d.usuarias.length;

  const ventanas: [string, number, number][] = [
    ["Día 1", 1, 1],
    ["Día 7", 7, 13],
    ["Día 30", 30, 59],
  ];
  const retencion = ventanas.map(([dia, desde, hasta]) => {
    const base = d.usuarias.filter((u) => diasEntre(diaLocal(u.creado), hoy) >= desde);
    const volvieron = base.filter((u) => {
      const alta = diaLocal(u.creado);
      return [...(act.get(u.id) ?? [])].some((x) => {
        const n = diasEntre(alta, x);
        return n >= desde && n <= hasta;
      });
    }).length;
    return { dia, base: base.length, volvieron, tasa: pct(volvieron, base.length) };
  });

  const pausasPorDia = Array.from({ length: 30 }, (_, i) => {
    const dia = diaLocal(new Date(d.ahora.getTime() - (29 - i) * DIA));
    return { dia, pausas: completadas.filter((p) => p.fecha === dia).length };
  });
  const mes = mesElegido ?? claveMes(d.ahora);
  const animos = new Map<string, number>();
  for (const p of d.pausas) if (diasEntre(p.fecha, hoy) < 30) animos.set(p.animo, (animos.get(p.animo) ?? 0) + 1);

  const hace30 = d.ahora.getTime() - 30 * DIA;
  const recientes = d.eventos.filter((e) => Date.parse(e.creado) >= hace30);
  const sesionesDe = (evento: string) => new Set(recientes.filter((e) => e.evento === evento).map((e) => e.session_id)).size;
  const embudo = [
    ["Vieron tu página de ventas", "landing_vista"],
    ["Empezaron el recorrido de inicio", "onboarding_iniciado"],
    ["Terminaron el recorrido", "onboarding_completado"],
    ["Vieron su primera pausa", "resultado_visto"],
    ["Vieron la pantalla de planes", "paywall_visto"],
    ["Eligieron un plan", "paywall_plan_elegido"],
    ["Fueron a pagar a Hotmart", "checkout_iniciado"],
  ].map(([paso, ev]) => ({ paso, sesiones: sesionesDe(ev) }));

  const porPaso = new Map<number, { paso: string; sesiones: Set<string> }>();
  for (const e of recientes) {
    if (e.evento !== "onboarding_paso_completado") continue;
    const numero = Number(e.props.numero);
    if (!Number.isFinite(numero)) continue;
    const fila = porPaso.get(numero) ?? { paso: String(e.props.paso ?? numero), sesiones: new Set<string>() };
    fila.sesiones.add(e.session_id);
    porPaso.set(numero, fila);
  }

  const ultimaActividad = new Map<string, string>();
  for (const [u, dias] of act) ultimaActividad.set(u, [...dias].sort().at(-1) ?? "");
  const pausasPorUsuaria = new Map<string, number>();
  for (const p of completadas) pausasPorUsuaria.set(p.user_id, (pausasPorUsuaria.get(p.user_id) ?? 0) + 1);

  return {
    cuentas,
    activasHoy: dentro(1),
    activas7: dentro(7),
    activas30: dentro(30),
    activadas: [...conPausa].length,
    activacion: pct(conPausa.size, cuentas),
    retencion,
    pausasPorDia,
    pausasMes: completadas.filter((p) => p.fecha.startsWith(mes)).length,
    activasMes: [...act.values()].filter((s) => [...s].some((x) => x.startsWith(mes))).length,
    cuentasNuevasMes: d.usuarias.filter((x) => claveMes(x.creado) === mes).length,
    animos: [...animos.entries()].map(([animo, veces]) => ({ animo, veces })).sort((a, b) => b.veces - a.veces),
    embudo,
    pasosOnboarding: [...porPaso.entries()].sort((a, b) => a[0] - b[0]).map(([numero, f]) => ({ numero, paso: f.paso, sesiones: f.sesiones.size })),
    hayEventos: d.eventos.length > 0,
    ultimaActividad,
    pausasPorUsuaria,
  };
}

// ─────────────────────────────────────── CANALES ───────────────────────────────────────
export const NOMBRE_CANAL: Record<string, string> = {
  afiliados: "Afiliadas",
  meta_ads: "Anuncios en Facebook/Instagram",
  tiktok_ads: "Anuncios en TikTok",
  google_ads: "Anuncios en Google",
  organico: "Redes y contenido gratis",
  email: "Correos",
  otro: "Otro",
  sin_dato: "Sin dato de origen",
};

export function canalDe(origen: string | null): string {
  if (!origen) return "sin_dato";
  const o = origen.toLowerCase();
  if (/afil|affiliate|hotlink/.test(o)) return "afiliados";
  if (/(^|[^a-z])(fb|ig)([^a-z]|$)|facebook|instagram|meta/.test(o)) return "meta_ads";
  if (/tiktok|tt_ads/.test(o)) return "tiktok_ads";
  if (/google|gads|youtube/.test(o)) return "google_ads";
  if (/mail|newsletter|correo/.test(o)) return "email";
  if (/organic|organico|bio|reel|post|whatsapp|wa/.test(o)) return "organico";
  return "otro";
}

export interface FilaCanal {
  canal: string;
  clientas: number;
  pagadoras: number;
  ingresosUSD: number;
  gastoUSD: number;
  cac: number | null;
  gananciaUSD: number;
}
export interface ResumenCanales {
  filas: FilaCanal[];
  arpuMensualUSD: number | null;
  ltvUSD: number | null;
  cacGlobalUSD: number | null;
  ratio: number | null;
  paybackMeses: number | null;
  gastoOtraMoneda: number;
}

export function canales(d: Datos, v: ResumenVentas): ResumenCanales {
  const porUsuaria = new Map(d.suscripciones.map((s) => [s.user_id, s]));
  const filas = new Map<string, FilaCanal>();
  const fila = (c: string) => {
    const f = filas.get(c) ?? { canal: c, clientas: 0, pagadoras: 0, ingresosUSD: 0, gastoUSD: 0, cac: null, gananciaUSD: 0 };
    filas.set(c, f);
    return f;
  };
  for (const s of d.suscripciones) {
    const f = fila(canalDe(s.origen));
    f.clientas += 1;
    if (s.primer_cobro) f.pagadoras += 1;
  }
  for (const t of d.transacciones) {
    if (!esUSD(t) || !t.user_id) continue;
    const f = fila(canalDe(porUsuaria.get(t.user_id)?.origen ?? null));
    f.ingresosUSD += t.tipo === "venta" ? montoMinor(t) : -montoMinor(t);
  }
  let gastoOtra = 0;
  for (const g of d.gastos) {
    if (g.moneda !== "USD") {
      gastoOtra += 1;
      continue;
    }
    fila(g.canal).gastoUSD += g.monto_minor;
  }
  for (const f of filas.values()) {
    f.cac = f.pagadoras > 0 && f.gastoUSD > 0 ? f.gastoUSD / f.pagadoras : null;
    f.gananciaUSD = f.ingresosUSD - f.gastoUSD;
  }
  const arpu = v.pagando > 0 ? v.mrrUSD / v.pagando : null;
  const ltv = arpu !== null && v.churnMes && v.churnMes > 0 ? arpu / v.churnMes : null;
  const gastoTotal = [...filas.values()].reduce((s, f) => s + f.gastoUSD, 0);
  const pagadorasConGasto = [...filas.values()].filter((f) => f.gastoUSD > 0).reduce((s, f) => s + f.pagadoras, 0);
  const cac = gastoTotal > 0 && pagadorasConGasto > 0 ? gastoTotal / pagadorasConGasto : null;
  return {
    filas: [...filas.values()].sort((a, b) => b.clientas - a.clientas),
    arpuMensualUSD: arpu,
    ltvUSD: ltv,
    cacGlobalUSD: cac,
    ratio: ltv !== null && cac ? ltv / cac : null,
    paybackMeses: cac !== null && arpu ? cac / arpu : null,
    gastoOtraMoneda: gastoOtra,
  };
}

// ─────────────────────────────────────── SALUD ───────────────────────────────────────
export interface GrupoError {
  mensaje: string;
  veces: number;
  sesiones: number;
  ultima: string;
  ruta: string | null;
}
export interface ResumenSalud {
  ultimoAviso: string | null;
  avisos7: number;
  fallas24: number;
  fallas7: number;
  sinClave24: number;
  sinClave7: number;
  porResultado: { resultado: string; veces: number }[];
  errores: GrupoError[];
  errores24: number;
  sesionesConError24: number;
  avisosPruebaEnviados: number;
  diferencias: Diferencia[];
}

/**
 * Revisión de coherencia Hotmart ↔ app (18/61): situaciones que solo existen si un aviso de Hotmart NO llegó.
 * No reemplaza comparar contra la API de Hotmart (necesita credenciales de la dueña), pero detecta el drift común.
 */
export interface Diferencia {
  userId: string;
  problema: string;
  desde: string;
}

export function salud(d: Datos): ResumenSalud {
  const ahora = d.ahora.getTime();
  const en = (iso: string, dias: number) => ahora - Date.parse(iso) < dias * DIA;
  const w7 = d.webhooks.filter((w) => en(w.recibido, 7));
  // Falla de PAGO = un aviso auténtico que no se pudo procesar. "Sin la clave" es otra cosa: alguien (o una prueba)
  // llamando sin la contraseña de Hotmart; se rechaza y no toca ningún pago, así que no alarma como pago fallido.
  const malos = (w: { resultado: string }) => w.resultado === "error";
  const sinClave = (w: { resultado: string }) => w.resultado === "no_autorizado";
  const porRes = new Map<string, number>();
  for (const w of w7) porRes.set(w.resultado, (porRes.get(w.resultado) ?? 0) + 1);

  const grupos = new Map<string, { veces: number; sesiones: Set<string>; ultima: string; ruta: string | null }>();
  for (const e of d.errores.filter((x) => en(x.creado, 7))) {
    const g = grupos.get(e.mensaje) ?? { veces: 0, sesiones: new Set<string>(), ultima: e.creado, ruta: e.ruta };
    g.veces += 1;
    if (e.session_id) g.sesiones.add(e.session_id);
    if (e.creado > g.ultima) g.ultima = e.creado;
    grupos.set(e.mensaje, g);
  }
  const e24 = d.errores.filter((x) => en(x.creado, 1));
  return {
    ultimoAviso: d.webhooks[0]?.recibido ?? null,
    avisos7: w7.length,
    fallas24: d.webhooks.filter((w) => en(w.recibido, 1) && malos(w)).length,
    fallas7: w7.filter(malos).length,
    sinClave24: d.webhooks.filter((w) => en(w.recibido, 1) && sinClave(w)).length,
    sinClave7: w7.filter(sinClave).length,
    porResultado: [...porRes.entries()].map(([resultado, veces]) => ({ resultado, veces })).sort((a, b) => b.veces - a.veces),
    errores: [...grupos.entries()]
      .map(([mensaje, g]) => ({ mensaje, veces: g.veces, sesiones: g.sesiones.size, ultima: g.ultima, ruta: g.ruta }))
      .sort((a, b) => b.sesiones - a.sesiones || b.veces - a.veces),
    errores24: e24.length,
    sesionesConError24: new Set(e24.map((x) => x.session_id)).size,
    avisosPruebaEnviados: d.avisosPrueba,
    diferencias: diferencias(d),
  };
}

function diferencias(d: Datos): Diferencia[] {
  const ahora = d.ahora.getTime();
  const lista: Diferencia[] = [];
  for (const s of d.suscripciones) {
    // La prueba terminó hace más de 1 día y Hotmart no avisó ni el cobro, ni la cancelación, ni el fallo.
    if (s.estado === "prueba" && s.prueba_termina && Date.parse(s.prueba_termina) < ahora - DIA)
      lista.push({ userId: s.user_id, problema: "Su prueba gratis terminó y Hotmart no avisó si cobró o canceló", desde: s.prueba_termina });
    // Plan pagado que ya venció sin que llegara la renovación ni la baja.
    if ((s.estado === "activa" || s.estado === "atrasada") && s.vence && Date.parse(s.vence) < ahora)
      lista.push({ userId: s.user_id, problema: "Su plan venció y Hotmart no avisó la renovación ni la baja", desde: s.vence });
  }
  return lista;
}

// ─────────────────────────────────────── AVISOS ───────────────────────────────────────
export interface Aviso {
  nivel: "alto" | "medio" | "info";
  titulo: string;
  porque: string;
  queHacer: string;
  enlace: string;
}

export function avisos(v: ResumenVentas, g: Ganancia, c: ResumenCanales, s: ResumenSalud, d: Datos): Aviso[] {
  const lista: Aviso[] = [];
  if (s.fallas24 > 0)
    lista.push({
      nivel: "alto",
      titulo: `Hotmart avisó ${s.fallas24} ${s.fallas24 === 1 ? "pago" : "pagos"} y tu app no ${s.fallas24 === 1 ? "lo pudo" : "los pudo"} procesar en las últimas 24 horas`,
      porque: "Alguien pudo haber pagado y no recibir su acceso (o al revés).",
      queHacer: "Revisa la sección Salud y escríbeme: lo reviso contigo.",
      enlace: "/admin/salud",
    });
  if (s.sinClave24 >= 10)
    lista.push({
      nivel: "medio",
      titulo: `${s.sinClave24} intentos de entrar a tus avisos de pago sin la clave de Hotmart hoy`,
      porque: "Tu app los rechazó todos, pero tantos seguidos pueden ser alguien probando o la clave de Hotmart mal copiada.",
      queHacer: "Si no cambiaste nada en Hotmart, avísame para revisarlo.",
      enlace: "/admin/salud",
    });
  if (g.brutoUSD > 0 && g.gananciaUSD <= 0)
    lista.push({
      nivel: "alto",
      titulo: "Este mes estás perdiendo dinero",
      porque: "Tus costos superan lo que cobras: vender más ahora empeora la pérdida.",
      queHacer: "Revisa tus gastos fijos y el gasto en anuncios antes de invertir más.",
      enlace: "/admin/ganancia",
    });
  if (v.bajasInvoluntariasMes >= 3 && v.bajasInvoluntariasMes > v.bajasVoluntariasMes)
    lista.push({
      nivel: "medio",
      titulo: `${v.bajasInvoluntariasMes} clientas se fueron este mes porque su pago falló`,
      porque: "Ellas sí querían seguir: es la pérdida más fácil de recuperar.",
      queHacer: "Escríbeles para que actualicen su tarjeta en Hotmart.",
      enlace: "/admin/ventas",
    });
  for (const f of c.filas)
    if (f.gastoUSD > 0 && f.ingresosUSD < f.gastoUSD)
      lista.push({
        nivel: "medio",
        titulo: `${NOMBRE_CANAL[f.canal] ?? f.canal} te costó más de lo que te dejó`,
        porque: `Gastaste ${usd(f.gastoUSD)} y ese canal trajo ${usd(Math.max(f.ingresosUSD, 0))} en ventas.`,
        queHacer: "Pausa o ajusta ese gasto hasta que traiga clientas que paguen.",
        enlace: "/admin/canales",
      });
  if (s.diferencias.length > 0)
    lista.push({
      nivel: "medio",
      titulo: `${s.diferencias.length} ${s.diferencias.length === 1 ? "clienta tiene" : "clientas tienen"} su plan distinto a lo que debería decir Hotmart`,
      porque: "Puede que un aviso de pago no haya llegado: alguien podría tener acceso sin pagar, o pagar sin acceso.",
      queHacer: "Revísalas en Salud y compáralas en tu panel de Hotmart.",
      enlace: "/admin/salud",
    });
  if (s.sesionesConError24 >= 5)
    lista.push({
      nivel: "medio",
      titulo: `${s.sesionesConError24} personas chocaron con un error hoy`,
      porque: "Un error repetido hace que la gente abandone la app.",
      queHacer: "Mira cuál es en Salud y avísame para arreglarlo.",
      enlace: "/admin/salud",
    });
  if (d.costos && Number(d.costos.impuestos_pct) === 0 && d.costosFijos.length === 0)
    lista.push({
      nivel: "info",
      titulo: "Anota tus impuestos y gastos fijos",
      porque: "Sin ellos, la ganancia limpia sale más alta de lo que de verdad te queda.",
      queHacer: "Agrégalos una sola vez en Ganancia real.",
      enlace: "/admin/ganancia",
    });
  return lista;
}

/** Primer mes con datos: la primera cuenta creada (antes de eso la app no existía). */
export function primerMes(d: Datos): string {
  const primera = d.usuarias.reduce<string | null>((min, u) => (!min || u.creado < min ? u.creado : min), null);
  return primera ? claveMes(primera) : claveMes(d.ahora);
}

/** Mes pedido por la URL (?mes=AAAA-MM): solo meses con datos, nunca futuros. */
export function mesValido(pedido: string | undefined, ahora: Date, desde = "2026-01"): string {
  const actual = claveMes(ahora);
  return pedido && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) && pedido <= actual && pedido >= desde ? pedido : actual;
}
export function mesVecino(mes: string, paso: -1 | 1): string {
  const [a, m] = mes.split("-").map(Number);
  const f = new Date(Date.UTC(a, m - 1 + paso, 15));
  return `${f.getUTCFullYear()}-${String(f.getUTCMonth() + 1).padStart(2, "0")}`;
}

// ─────────────────────────────────────── FORMATO ───────────────────────────────────────
export const usd = (minor: number, decimales = 2) =>
  (minor / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: decimales, maximumFractionDigits: decimales });
export const porcentaje = (x: number | null, dec = 0) => (x === null ? null : `${(x * 100).toFixed(dec)}%`);
