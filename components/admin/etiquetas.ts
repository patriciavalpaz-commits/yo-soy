// Cómo se nombra cada estado de plan en el panel (texto + color con significado).
import type { GrupoEstado } from "@/lib/admin/metricas";

export const ETIQUETA_GRUPO: Record<GrupoEstado, { texto: string; tono: "bueno" | "medio" | "malo" | "neutro" }> = {
  pagando: { texto: "Pagando", tono: "bueno" },
  prueba: { texto: "Prueba gratis", tono: "medio" },
  cortesia: { texto: "Regalo", tono: "bueno" },
  cancelada: { texto: "Canceló", tono: "malo" },
  terminada: { texto: "Plan terminado", tono: "neutro" },
  gratis: { texto: "Gratis", tono: "neutro" },
};
