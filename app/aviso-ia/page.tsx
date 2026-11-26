import { PaginaTexto } from "@/components/app/PaginaTexto";

export const metadata = { title: "Aviso de IA — Yo Soy" };

export default function AvisoIa() {
  return (
    <PaginaTexto titulo="Cómo usamos la inteligencia artificial" aviso="Borrador: el texto legal definitivo se revisa antes de empezar a vender.">
      <p>Las oraciones y reflexiones de Yo Soy se escriben con ayuda de inteligencia artificial, siempre a partir de un versículo real de la Biblia.</p>
      <h2>Lo que la IA nunca hace</h2>
      <p>Nunca cambia ni inventa textos bíblicos: la Escritura se muestra tal cual, de la Reina-Valera 1909.</p>
      <h2>Un apoyo, no un reemplazo</h2>
      <p>Yo Soy acompaña tu vida de oración, pero no sustituye a tu iglesia, a un consejero ni a un profesional de la salud. Si estás pasando por una crisis, busca ayuda de inmediato.</p>
    </PaginaTexto>
  );
}
