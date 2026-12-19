// "Instalar en tu celular": guarda el aviso de instalación que manda Chrome/Android (llega una sola vez al cargar,
// por eso se escucha desde el layout raíz) y detecta en qué celular/navegador está la clienta para darle los pasos justos.

type AvisoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let aviso: AvisoInstalar | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

export function escucharInstalacion(): () => void {
  const alAviso = (e: Event) => {
    e.preventDefault(); // nosotros mostramos el botón, sin el cartel automático de Chrome
    aviso = e as AvisoInstalar;
    avisar();
  };
  const alInstalar = () => {
    aviso = null;
    try {
      localStorage.setItem("yosoy:instalada", "1");
    } catch {
      /* sin almacenamiento: solo se deja de ofrecer en esta visita */
    }
    avisar();
  };
  window.addEventListener("beforeinstallprompt", alAviso);
  window.addEventListener("appinstalled", alInstalar);
  return () => {
    window.removeEventListener("beforeinstallprompt", alAviso);
    window.removeEventListener("appinstalled", alInstalar);
  };
}

export function suscribirInstalacion(f: () => void): () => void {
  oyentes.add(f);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", f);
  return () => {
    oyentes.delete(f);
    mq.removeEventListener("change", f);
  };
}

export type Plataforma = "lista" | "instalada" | "iphone" | "iphone-otro" | "dentro-de-red" | "android" | "computadora";

/** Qué le corresponde a esta clienta ahora mismo. "lista" = Chrome ya nos dio el botón de instalar de 1 toque. */
export function plataformaInstalar(): Plataforma {
  const ua = navigator.userAgent;
  const nav = navigator as Navigator & { standalone?: boolean };
  if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return "instalada";
  if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(ua)) return "dentro-de-red";
  if (aviso) return "lista";
  const esIphone = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (esIphone) return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) ? "iphone-otro" : "iphone";
  if (/Android/i.test(ua)) return "android";
  return "computadora";
}

/** Abre el cartel de instalar de Chrome. Devuelve true si la clienta aceptó. */
export async function pedirInstalacion(): Promise<boolean> {
  if (!aviso) return false;
  const a = aviso;
  await a.prompt();
  const { outcome } = await a.userChoice;
  aviso = null;
  avisar();
  return outcome === "accepted";
}

/** La instalamos desde aquí alguna vez (el navegador no siempre sabe que existe el ícono). */
export function instaladaAntes(): boolean {
  try {
    return localStorage.getItem("yosoy:instalada") === "1";
  } catch {
    return false;
  }
}

const CLAVE_OCULTA = "yosoy:instalar-oculto";
export function instalarOculto(): boolean {
  try {
    return localStorage.getItem(CLAVE_OCULTA) === "1" || localStorage.getItem("yosoy:instalada") === "1";
  } catch {
    return false;
  }
}
export function ocultarInstalar(): void {
  try {
    localStorage.setItem(CLAVE_OCULTA, "1");
  } catch {
    /* sin almacenamiento: se oculta solo en esta visita */
  }
  avisar();
}

/** Deshacer el "Ahora no" de Hoy. */
export function mostrarInstalar(): void {
  try {
    localStorage.removeItem(CLAVE_OCULTA);
  } catch {
    /* sin almacenamiento: nada que deshacer */
  }
  avisar();
}
