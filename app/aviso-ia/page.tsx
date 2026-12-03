import Link from "next/link";
import { PaginaTexto } from "@/components/app/PaginaTexto";
import { FECHA_LEGAL } from "@/lib/legal";

export const metadata = { title: "Cómo se escriben tus oraciones — Yo Soy" };

// Verdad del producto (2026-12-03): con el plan completo, la oración y la reflexión del día pueden escribirse con IA (Claude, de
// Anthropic) a partir del versículo de su pausa; si no es posible, se usa el texto escrito de antemano para su ánimo (lib/pausa/ia.ts).
export default function AvisoOraciones() {
  return (
    <PaginaTexto titulo="Cómo se escriben tus oraciones" actualizado={FECHA_LEGAL}>
      <p>
        Cada oración y cada reflexión de Yo Soy está escrita con cuidado para una forma de llegar: ansiosa, cansada, lejos de Dios, en paz u
        otra. Se escribieron con ayuda de herramientas de escritura, incluida la inteligencia artificial, y se revisaron una por una.
      </p>

      <h2>Tu oración única de cada día</h2>
      <p>
        Con el plan completo, tu oración y tu reflexión de cada día se escriben especialmente para ti con <strong>Claude</strong>, una
        inteligencia artificial de la empresa Anthropic. Siempre parten del versículo de tu pausa y siguen reglas firmes: hablarle a Dios con
        sencillez, no cambiar ni inventar la Escritura y no prometer resultados.
      </p>
      <p>
        Para escribirla, Claude recibe solo lo necesario: tu nombre (si nos lo diste), cómo llegas hoy, lo que más te pesa, tu momento del día y,
        si elegiste &quot;otra cosa&quot;, las palabras que escribiste. <strong>No recibe tu correo ni tus datos de pago.</strong> Anthropic no usa
        esa información para entrenar sus modelos.
      </p>
      <p>
        Si en algún momento no es posible escribirla, recibes una oración escrita de antemano para tu forma de llegar, completada con lo que más
        te pesa y tu momento del día. Sin plan, ves la oración escrita de antemano y nada se envía a la inteligencia artificial.
      </p>

      <h2>La Escritura nunca se cambia</h2>
      <p>Los versículos se muestran tal cual, de la Biblia Reina-Valera 1909. Las oraciones solo te ayudan a hablar con Dios a partir de ellos.</p>

      <h2>Un apoyo, no un reemplazo</h2>
      <p>
        Yo Soy acompaña tu vida de oración, pero no sustituye a tu iglesia, a un consejero ni a un profesional de la salud, y no da consejo
        médico ni psicológico. Si estás pasando por una crisis o piensas en hacerte daño, busca ayuda de inmediato en los servicios de
        emergencia o una línea de ayuda de tu país.
      </p>
      <p>
        Más detalles en los <Link href="/terminos">Términos</Link> y el <Link href="/privacidad">Aviso de privacidad</Link>.
      </p>
    </PaginaTexto>
  );
}
