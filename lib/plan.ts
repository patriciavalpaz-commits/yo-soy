// Qué incluye cada plan (Plan Maestro, ESTADO.md): GRATIS para siempre = Biblia RV1909 completa + versículo del día.
// PLAN COMPLETO (prueba de 7 días o pago) = pausa diaria con oración y reflexión por ánimo, fondos descargables y racha.
//
// HOY el acceso completo solo puede venir del cobro real (Hotmart → webhook → cuenta), que se conecta en la Sesión 6.
// Hasta entonces nadie tiene plan completo y esta lectura local es SOLO de presentación: en la Sesión 6 la decisión
// pasa al servidor (plan validado en la sesión de la cuenta), nunca a un dato que el navegador pueda editar.

const CLAVE = "yosoy:acceso";

export type Acceso = "gratis" | "completo";

export function leerAcceso(): Acceso {
  try {
    return localStorage.getItem(CLAVE) === "completo" ? "completo" : "gratis";
  } catch (e) {
    console.warn("[plan] no se pudo leer el acceso", e);
    return "gratis";
  }
}

export const INCLUYE_GRATIS = ["La Biblia completa", "Tu versículo del día"] as const;
export const INCLUYE_COMPLETO = ["Tu oración y tu reflexión de cada día", "Tu fondo del día para el celular", "Tu racha y lo que Luz nota de tu semana"] as const;
