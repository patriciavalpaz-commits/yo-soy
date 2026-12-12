// La oración y la reflexión del día. Dos modos:
//  · app     → con plan completo: la oración ÚNICA escrita con IA. Cuenta gratis: la pausa de siempre (oración base +
//              reflexión, sin IA ni costo) para que el hábito y la racha existan también gratis (crítica de expertos #8,
//              aprobado por la dueña 2026-12-12). Sin sesión: solo la primera frase (vista previa).
//  · muestra → la PRIMERA pausa del recorrido de inicio (02B: valor antes de pagar). Es la muestra gratis diseñada.
import { NextResponse, type NextRequest } from "next/server";
import { accesoActual } from "@/lib/pausa/acceso";
import { dentroDelLimite } from "@/lib/limite";
import { oracionDelDia } from "@/lib/pausa/ia";
import { supabaseServidor } from "@/lib/supabase/server";
import { oracionBase, REFLEXIONES } from "@/lib/pausa/contenido";
import type { Animo, Momento, Peso } from "@/lib/onboarding";

const ANIMOS = new Set<Animo>(["ansiosa", "cansada", "lejos", "en-paz", "otra"]);
const PESOS = new Set<Peso>(["trabajo", "familia", "dinero", "salud", "fe", "otra"]);
const MOMENTOS = new Set<Momento>(["despertar", "descanso", "dormir"]);
const LIMITE_MUESTRA_POR_HORA = 30;
const SIN_CACHE = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const animo = q.get("animo") as Animo;
  const peso = q.get("peso") as Peso;
  const momento = q.get("momento") as Momento;
  if (!ANIMOS.has(animo) || !PESOS.has(peso) || !MOMENTOS.has(momento)) {
    return NextResponse.json({ error: "datos inválidos" }, { status: 400, headers: SIN_CACHE });
  }
  const oracion = oracionBase({ animo, pesos: [peso], momento });

  if (q.get("modo") === "muestra") {
    // Una persona real ve su primera pausa 1-3 veces; 30 por hora ya es alguien descargando todas las combinaciones.
    if (!(await dentroDelLimite(request, "pausa-muestra", LIMITE_MUESTRA_POR_HORA))) {
      return NextResponse.json({ error: "demasiados pedidos" }, { status: 429, headers: SIN_CACHE });
    }
    return NextResponse.json({ acceso: "muestra", oracion, reflexion: REFLEXIONES[animo] }, { headers: SIN_CACHE });
  }

  let acceso;
  try {
    acceso = await accesoActual();
  } catch (e) {
    console.error("[pausa] no se pudo revisar el plan", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "no se pudo revisar" }, { status: 503, headers: SIN_CACHE });
  }
  if (acceso === "gratis") return NextResponse.json({ acceso, oracion, reflexion: REFLEXIONES[animo], unica: false }, { headers: SIN_CACHE });
  if (acceso !== "completo") return NextResponse.json({ acceso, vistaPrevia: oracion[0] }, { headers: SIN_CACHE });
  // Con plan: la oración ÚNICA del día escrita con IA; si no se puede, la de siempre (nunca queda sin oración).
  const {
    data: { user },
  } = await (await supabaseServidor()).auth.getUser();
  const unica = user ? await oracionDelDia(user.id, animo, peso, momento) : null;
  if (unica) return NextResponse.json({ acceso, oracion: unica.oracion, reflexion: unica.reflexion, unica: true }, { headers: SIN_CACHE });
  return NextResponse.json({ acceso, oracion, reflexion: REFLEXIONES[animo] }, { headers: SIN_CACHE });
}
