"use client";

// Si eligió un plan de pago pero entró por el enlace del correo (y no llegó a la página de pago), se lo recordamos
// con UN botón. Desaparece en cuanto Hotmart confirma su prueba o su pago.

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { rastrear } from "@/lib/analitica";
import { checkoutConfigurado, leerIntencion, urlCheckout, type PlanPago } from "@/lib/checkout";
import { useAcceso } from "@/lib/useAcceso";
import { supabaseNavegador } from "@/lib/supabase/client";

export function PlanPendiente() {
  const { acceso } = useAcceso(); // si ya tiene el plan completo (según el servidor), no se le ofrece pagar
  const [destino, setDestino] = useState<{ plan: PlanPago; url: string } | null>(null);

  useEffect(() => {
    const plan = leerIntencion();
    if (!plan || !checkoutConfigurado()) return;
    let activo = true;
    supabaseNavegador()
      ?.auth.getUser()
      .then(({ data }) => {
        const url = urlCheckout(plan, data.user?.email);
        if (activo && url) setDestino({ plan, url });
      });
    return () => {
      activo = false;
    };
  }, []);

  if (!destino || acceso !== "gratis") return null;
  return (
    <motion.a
      href={destino.url}
      onClick={() => rastrear("checkout_iniciado", { plan_elegido: destino.plan })}
      whileTap={{ scale: 0.97 }}
      className="mt-4 flex items-center gap-3 rounded-[var(--radius-card)] p-4 text-[var(--on-accent)] shadow-[var(--shadow-2)] [background:var(--cta-bg)]"
    >
      <Sparkles size={22} className="shrink-0" aria-hidden="true" />
      <span className="flex-1 text-sm leading-snug">
        <strong className="block text-base font-semibold">
          {destino.plan === "anual" ? "Activa tus 7 días gratis" : "Activa tu plan mensual"}
        </strong>
        Te falta un paso para tu oración diaria, tu fondo y tu racha.
      </span>
    </motion.a>
  );
}
