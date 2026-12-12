import Link from "next/link";
import { PaginaTexto } from "@/components/app/PaginaTexto";
import { CORREO_LEGAL, FECHA_LEGAL } from "@/lib/legal";

export const metadata = { title: "Política de reembolsos — Yo Soy" };

// Alineada con la garantía configurada EN HOTMART (7 días, confirmada por la dueña 2026-11-30) y con lo que prometen la
// página de ventas, la pantalla de planes, Mi plan y el correo del día 5. Nunca menos de 7 días (retracto del CDC).
export default function Reembolsos() {
  return (
    <PaginaTexto titulo="Política de reembolsos" actualizado={FECHA_LEGAL}>
      <h2>La Garantía de Paz</h2>
      <p>
        Tienes <strong>7 días desde tu primer pago</strong> para pedir el reembolso total, sin preguntas. En el plan anual, el primer pago llega
        al terminar tus 7 días de prueba gratis, así que la garantía empieza a contar ese día. En el plan mensual empieza el día que pagas.
      </p>

      <h2>Cómo pedirlo</h2>
      <p>
        Dentro de esos 7 días, pídelo en Hotmart, donde pagaste: entra a{" "}
        <a href="https://consumer.hotmart.com/purchase" target="_blank" rel="noopener noreferrer">
          consumer.hotmart.com
        </a>{" "}
        con el correo de tu compra y ve a Mis compras › Yo Soy › Solicitar reembolso. También tienes el botón en la app, en Yo › Mi plan.
        Hotmart te devuelve el dinero por el mismo medio de pago, según sus tiempos.
      </p>
      <p>
        Si algo no te funciona, escríbenos a <a href={`mailto:${CORREO_LEGAL}`}>{CORREO_LEGAL}</a> y te ayudamos.
      </p>

      <h2>Qué pasa después</h2>
      <p>
        Al aprobarse el reembolso, termina el acceso al plan completo. Tu cuenta, la Biblia completa, tu versículo del día y tu pausa diaria siguen siendo tuyos,
        gratis.
      </p>

      <h2>Renovaciones</h2>
      <p>
        La garantía aplica al primer pago. Las renovaciones no se reembolsan, pero puedes cancelar cuando quieras para que no se te vuelva a
        cobrar. Así se cancela: <Link href="/terminos">Términos › Cómo cancelar</Link>.
      </p>

      <h2>Antes de pedir un contracargo al banco</h2>
      <p>
        Si no reconoces un cobro, escríbenos primero: lo revisamos contigo y, si corresponde, el reembolso por Hotmart es más rápido que un
        reclamo al banco.
      </p>
    </PaginaTexto>
  );
}
