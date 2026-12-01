// Datos crudos del panel. Solo servidor y solo DESPUÉS de requerirAdmin(): usa la clave secreta (salta RLS).
// Escala: lecturas completas pensadas para la etapa actual (cientos/miles de filas). Al pasar ~20k clientas, mover los
// agregados a vistas/RPC en SQL (anotado en ESTADO.md).
import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export interface FilaSuscripcion {
  user_id: string;
  estado: string;
  plan: "anual" | "mensual" | null;
  vence: string | null;
  prueba_termina: string | null;
  primer_cobro: string | null;
  actualizado: string;
  origen: string | null;
  cortesia_nota: string | null;
}
export interface FilaTransaccion {
  transaccion: string;
  tipo: "venta" | "reembolso" | "contracargo";
  user_id: string | null;
  monto: number | null;
  monto_minor: number | null;
  moneda: string | null;
  comision_hotmart_minor: number | null;
  comision_afiliado_minor: number | null;
  neto_minor: number | null;
  afiliado: string | null;
  ocurrio: string;
}
export interface FilaPausa {
  user_id: string;
  fecha: string;
  animo: string;
  completada: boolean;
}
export interface FilaEvento {
  evento: string;
  user_id: string | null;
  session_id: string;
  source: string | null;
  props: Record<string, unknown>;
  creado: string;
}
export interface FilaError {
  mensaje: string;
  contexto: string | null;
  ruta: string | null;
  user_id: string | null;
  session_id: string | null;
  creado: string;
}
export interface FilaWebhook {
  tipo: string | null;
  resultado: string;
  recibido: string;
}
export interface Usuaria {
  id: string;
  email: string;
  creado: string;
  ultimoAcceso: string | null;
  nombre: string | null;
}
export interface CostosConfig {
  impuestos_pct: number;
  hotmart_pct_estimado: number;
  hotmart_fija_minor_estimada: number;
  actualizado: string;
}
export interface CostoFijo {
  id: number;
  concepto: string;
  monto_minor: number;
  moneda: string;
  periodicidad: "mensual" | "anual";
  activo: boolean;
}
export interface Gasto {
  id: number;
  canal: string;
  monto_minor: number;
  moneda: string;
  desde: string;
  hasta: string;
  nota: string | null;
}
export interface Encuesta {
  motivo: string;
  detalle: string | null;
  creada: string;
}

export interface Datos {
  usuarias: Usuaria[];
  suscripciones: FilaSuscripcion[];
  transacciones: FilaTransaccion[];
  pausas: FilaPausa[];
  eventos: FilaEvento[];
  errores: FilaError[];
  webhooks: FilaWebhook[];
  costos: CostosConfig | null;
  costosFijos: CostoFijo[];
  gastos: Gasto[];
  encuestas: Encuesta[];
  avisosPrueba: number;
  ahora: Date;
}

const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();

async function todasLasUsuarias(): Promise<Usuaria[]> {
  const admin = supabaseAdmin();
  if (!admin) return [];
  const salida: Usuaria[] = [];
  for (let pagina = 1; pagina <= 50; pagina++) {
    const { data, error } = await admin.auth.admin.listUsers({ page: pagina, perPage: 1000 });
    if (error) throw error;
    for (const u of data.users) {
      const meta = u.user_metadata as { nombre?: unknown } | undefined;
      salida.push({
        id: u.id,
        email: u.email ?? "(sin correo)",
        creado: u.created_at,
        ultimoAcceso: u.last_sign_in_at ?? null,
        nombre: typeof meta?.nombre === "string" ? meta.nombre : null,
      });
    }
    if (data.users.length < 1000) break;
  }
  return salida;
}

export async function cargarDatos(): Promise<Datos> {
  const admin = supabaseAdmin();
  if (!admin) throw new Error("Falta la configuración del servidor (clave secreta de Supabase).");

  const [usuarias, sus, tx, pau, ev, er, wh, cfg, cf, gs, enc, perfiles, avisos] = await Promise.all([
    todasLasUsuarias(),
    admin.from("suscripciones").select("user_id, estado, plan, vence, prueba_termina, primer_cobro, actualizado, origen, cortesia_nota"),
    admin.from("transacciones").select("transaccion, tipo, user_id, monto, monto_minor, moneda, comision_hotmart_minor, comision_afiliado_minor, neto_minor, afiliado, ocurrio"),
    admin.from("pausas").select("user_id, fecha, animo, completada"),
    admin.from("event_log").select("evento, user_id, session_id, source, props, creado").gte("creado", hace(120)).limit(50000),
    admin.from("error_log").select("mensaje, contexto, ruta, user_id, session_id, creado").gte("creado", hace(30)).order("creado", { ascending: false }).limit(2000),
    admin.from("webhook_log").select("tipo, resultado, recibido").gte("recibido", hace(30)).order("recibido", { ascending: false }).limit(2000),
    admin.from("costos_config").select("impuestos_pct, hotmart_pct_estimado, hotmart_fija_minor_estimada, actualizado").eq("id", 1).maybeSingle(),
    admin.from("costos_fijos").select("id, concepto, monto_minor, moneda, periodicidad, activo").order("creado"),
    admin.from("acquisition_spend").select("id, canal, monto_minor, moneda, desde, hasta, nota").order("desde", { ascending: false }),
    admin.from("encuestas_cancelacion").select("motivo, detalle, creada").order("creada", { ascending: false }).limit(500),
    admin.from("perfiles").select("user_id, nombre"),
    admin.from("suscripciones").select("user_id", { count: "exact", head: true }).not("aviso_prueba_enviado", "is", null),
  ]);
  for (const r of [sus, tx, pau, ev, er, wh, cfg, cf, gs, enc, perfiles, avisos]) if (r.error) throw r.error;

  const nombres = new Map<string, string>();
  for (const p of (perfiles.data ?? []) as { user_id: string; nombre: string | null }[]) if (p.nombre) nombres.set(p.user_id, p.nombre);

  return {
    usuarias: usuarias.map((u) => ({ ...u, nombre: nombres.get(u.id) ?? u.nombre })),
    suscripciones: (sus.data ?? []) as FilaSuscripcion[],
    transacciones: (tx.data ?? []) as FilaTransaccion[],
    pausas: (pau.data ?? []) as FilaPausa[],
    eventos: (ev.data ?? []) as FilaEvento[],
    errores: (er.data ?? []) as FilaError[],
    webhooks: (wh.data ?? []) as FilaWebhook[],
    costos: (cfg.data as CostosConfig | null) ?? null,
    costosFijos: (cf.data ?? []) as CostoFijo[],
    gastos: (gs.data ?? []) as Gasto[],
    encuestas: (enc.data ?? []) as Encuesta[],
    avisosPrueba: avisos.count ?? 0,
    ahora: new Date(),
  };
}
