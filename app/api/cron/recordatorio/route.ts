// Recordatorio diario (24 · gatillo externo): cada hora (pg_cron en Supabase) revisa a quién le toca su momento del día
// en SU zona horaria y le manda un correo con el versículo del día y el botón a su pausa.
// Diseño SIN clave compartida: llamarlo de más es inofensivo — reclama cada envío con un UPDATE condicional
// (recordatorio_ultimo = hoy local), nunca manda dos el mismo día, no envía si ya hizo su pausa y solo responde
// conteos. Así la base de datos no guarda ningún secreto.
import { connection, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { correoRecordatorio } from "@/lib/correo";
import { versiculoDelDia } from "@/lib/contenido";
import { firmaBaja } from "@/lib/recordatorio";
import { calcularRacha } from "@/lib/progreso";

const HORA_DEL_MOMENTO: Record<string, number> = { despertar: 7, descanso: 13, dormir: 21 };
const ZONA_POR_DEFECTO = "America/Bogota";

function ahoraEn(zona: string): { hora: number; dia: string } {
  const valida = (() => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: zona });
      return zona;
    } catch {
      return ZONA_POR_DEFECTO; // zona guardada inválida: se usa la de LATAM por defecto, nunca se cae la tarea
    }
  })();
  const ahora = new Date();
  const hora = Number(new Intl.DateTimeFormat("en-US", { timeZone: valida, hour: "numeric", hourCycle: "h23" }).format(ahora));
  const dia = ahora.toLocaleDateString("en-CA", { timeZone: valida });
  return { hora, dia };
}

interface Fila {
  user_id: string;
  nombre: string | null;
  momento: string | null;
  zona: string | null;
  recordatorio_ultimo: string | null;
}

export async function GET() {
  await connection();
  const admin = supabaseAdmin();
  if (!admin || !process.env.RESEND_API_KEY) return NextResponse.json({ error: "no configurado" }, { status: 503 });

  const { data, error } = await admin
    .from("perfiles")
    .select("user_id, nombre, momento, zona, recordatorio_ultimo")
    .eq("recordatorio", true)
    .not("momento", "is", null)
    .limit(5000)
    .returns<Fila[]>();
  if (error) return NextResponse.json({ error: "lectura" }, { status: 500 });

  let enviados = 0;
  for (const f of data ?? []) {
    const objetivo = HORA_DEL_MOMENTO[f.momento ?? ""];
    if (objetivo === undefined) continue;
    const { hora, dia } = ahoraEn(f.zona ?? ZONA_POR_DEFECTO);
    if (hora !== objetivo || f.recordatorio_ultimo === dia) continue;

    // ¿Ya hizo su pausa hoy? Entonces no se le recuerda nada.
    const { data: hecha } = await admin.from("pausas").select("fecha").eq("user_id", f.user_id).eq("fecha", dia).eq("completada", true).limit(1);
    if (hecha?.length) continue;

    // Reclamo atómico: solo una ejecución gana el envío de hoy.
    const { data: reclamada } = await admin
      .from("perfiles")
      .update({ recordatorio_ultimo: dia })
      .eq("user_id", f.user_id)
      .or(`recordatorio_ultimo.is.null,recordatorio_ultimo.neq.${dia}`)
      .select("user_id");
    if (!reclamada?.length) continue;

    const { data: u } = await admin.auth.admin.getUserById(f.user_id);
    const correo = u?.user?.email;
    if (!correo) continue;
    // Su racha (para el asunto): pausas completadas de los últimos 60 días.
    const desde = new Date(Date.parse(`${dia}T12:00:00Z`) - 60 * 86_400_000).toISOString().slice(0, 10);
    const { data: hechas } = await admin.from("pausas").select("fecha, animo, completada").eq("user_id", f.user_id).eq("completada", true).gte("fecha", desde);
    const racha = calcularRacha(hechas ?? [], dia).dias;
    const ok = await correoRecordatorio(correo, f.nombre, f.momento ?? "", versiculoDelDia(dia), `${f.user_id}`, firmaBaja(f.user_id), dia, racha);
    if (ok) enviados++;
    else await admin.from("perfiles").update({ recordatorio_ultimo: f.recordatorio_ultimo }).eq("user_id", f.user_id); // se reintenta la hora siguiente
  }
  return NextResponse.json({ revisadas: data?.length ?? 0, enviados });
}
