// Qué incluye cada plan (Plan Maestro, ESTADO.md): GRATIS para siempre = Biblia RV1909 completa + versículo del día.
// PLAN COMPLETO (prueba de 7 días o pago) = pausa diaria con oración y reflexión por ánimo, fondos descargables y racha.
//
// Quién tiene el plan completo lo decide SIEMPRE el servidor (lib/pausa/acceso.ts → /api/acceso, hook useAcceso).

export const INCLUYE_GRATIS = ["La Biblia completa", "Tu versículo del día"] as const;
export const INCLUYE_COMPLETO = ["Tu oración y tu reflexión de cada día", "Tu fondo del día para el celular", "Tu racha y lo que Luz nota de tu semana"] as const;
