// Qué incluye cada plan (cambio aprobado por la dueña 2026-12-12, crítica de expertos #8):
// GRATIS para siempre = Biblia RV1909 + versículo del día + pausa diaria de siempre (oración base y reflexión) + racha.
// PLAN COMPLETO (prueba de 7 días o pago) = oración ÚNICA escrita para ella cada día, fondo nuevo cada día y regalos.
//
// Quién tiene el plan completo lo decide SIEMPRE el servidor (lib/pausa/acceso.ts → /api/acceso, hook useAcceso).

export const INCLUYE_GRATIS = ["La Biblia completa", "Tu versículo del día", "Tu pausa diaria y tu racha"] as const;
export const INCLUYE_COMPLETO = ["Tu oración escrita solo para ti, cada día", "Tu fondo del día para el celular", "Tus regalos y lo que Luz nota de tu semana"] as const;
