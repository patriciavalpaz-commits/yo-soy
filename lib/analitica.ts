// Eventos de producto (contrato de 36) → /api/eventos → event_log (fuente de verdad del panel; sin PostHog).
// El navegador solo manda el NOMBRE del evento y propiedades chicas; quién es la usuaria lo decide el servidor por
// su sesión (nunca un user_id enviado desde aquí). Nunca bloquea la interfaz: si falla, se pierde ese evento y nada más.

export type EventoProducto =
  | "landing_vista"
  | "onboarding_iniciado"
  | "onboarding_paso_completado"
  | "onboarding_completado"
  | "resultado_visto"
  | "paywall_visto"
  | "paywall_plan_elegido"
  | "checkout_iniciado"
  | "app_abierta"
  | "sesion_iniciada"
  | "pausa_completada";

const CLAVE_SESION = "yosoy:sid";
const CLAVE_ORIGEN = "yosoy:origen";
const CLAVE_DIA = "yosoy:ultimo-dia";
const CLAVE_ABIERTA = "yosoy:app-abierta";

function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null; // almacenamiento bloqueado (modo privado): el evento sale sin ese dato
  }
}

function escribir(clave: string, valor: string): void {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // almacenamiento bloqueado: no hay dónde recordarlo, y no es motivo para interrumpir a la usuaria
  }
}

export function idSesion(): string {
  let id = leer(CLAVE_SESION);
  if (!id) {
    id = crypto.randomUUID();
    escribir(CLAVE_SESION, id);
  }
  return id;
}

/** Origen del primer contacto (?utm_source= / ?src= / ?sck=), normalizado y guardado una sola vez. */
export function origen(): string | null {
  const guardado = leer(CLAVE_ORIGEN);
  if (guardado) return guardado;
  const q = new URLSearchParams(window.location.search);
  const crudo = q.get("utm_source") ?? q.get("src") ?? q.get("sck");
  const limpio = crudo?.trim().toLowerCase().slice(0, 64).replace(/[^\w.\-:]/g, "");
  if (!limpio) return null;
  escribir(CLAVE_ORIGEN, limpio);
  return limpio;
}

export function rastrear(evento: EventoProducto, props: Record<string, string | number | boolean> = {}): void {
  if (typeof window === "undefined") return;
  const cuerpo = JSON.stringify({ evento, session_id: idSesion(), source: origen(), props });
  try {
    const enviado = navigator.sendBeacon?.("/api/eventos", new Blob([cuerpo], { type: "application/json" }));
    if (!enviado) void fetch("/api/eventos", { method: "POST", body: cuerpo, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
  } catch {
    // sin red o navegador sin beacon: el evento se pierde, la app sigue
  }
}

/** Una vez en la vida (app_abierta) y una vez por día activo (sesion_iniciada) — base de activación y D1/D7/D30. */
export function rastrearVisitaApp(): void {
  const hoy = new Date().toLocaleDateString("en-CA");
  if (!leer(CLAVE_ABIERTA)) {
    escribir(CLAVE_ABIERTA, hoy);
    rastrear("app_abierta");
  }
  if (leer(CLAVE_DIA) !== hoy) {
    escribir(CLAVE_DIA, hoy);
    rastrear("sesion_iniciada");
  }
}

export function reportarError(mensaje: string, contexto: string): void {
  if (typeof window === "undefined") return;
  const cuerpo = JSON.stringify({ mensaje: mensaje.slice(0, 500), contexto: contexto.slice(0, 120), ruta: window.location.pathname.slice(0, 200), session_id: idSesion() });
  void fetch("/api/errores", { method: "POST", body: cuerpo, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
}
