import Link from "next/link";
import { PaginaTexto } from "@/components/app/PaginaTexto";
import { FECHA_LEGAL } from "@/lib/legal";

export const metadata = { title: "Cómo se escriben tus oraciones — Yo Soy" };

// Verdad del producto (auditoría legal 2026-12-01): las oraciones y reflexiones son textos ESCRITOS DE ANTEMANO para cada
// ánimo, se completan en el servidor con lo que más te pesa y tu momento del día, y NUNCA se envía nada a una IA.
export default function AvisoOraciones() {
  return (
    <PaginaTexto titulo="Cómo se escriben tus oraciones" actualizado={FECHA_LEGAL}>
      <p>
        Cada oración y cada reflexión de Yo Soy está escrita con cuidado para una forma de llegar: ansiosa, cansada, lejos de Dios, en paz u
        otra. Se escribieron con ayuda de herramientas de escritura, incluida la inteligencia artificial, y se revisaron una por una.
      </p>

      <h2>Cómo se hace tuya</h2>
      <p>
        Cuando eliges cómo llegas hoy, Yo Soy toma la oración de ese ánimo y la completa con lo que más te pesa y tu momento del día. Eso pasa en
        nuestros servidores: <strong>tus datos nunca se envían a una inteligencia artificial</strong>.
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
