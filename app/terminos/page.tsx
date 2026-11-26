import { PaginaTexto } from "@/components/app/PaginaTexto";

export const metadata = { title: "Términos y Condiciones — Yo Soy" };

export default function Terminos() {
  return (
    <PaginaTexto titulo="Términos y Condiciones" aviso="Borrador: el texto legal definitivo se revisa antes de empezar a vender.">
      <p>Al usar Yo Soy aceptas estos términos. Los escribimos en lenguaje sencillo.</p>
      <h2>Lo que siempre es gratis</h2>
      <p>La Biblia Reina-Valera 1909 completa y tu versículo del día son gratis para siempre, tengas o no un plan de pago.</p>
      <h2>Planes de pago</h2>
      <p>El plan anual incluye 7 días gratis; antes del primer cobro te avisamos por correo. El plan mensual se cobra desde el primer día. Puedes cancelar cuando quieras y no se te cobrará el siguiente periodo.</p>
      <h2>Contenido</h2>
      <p>Los textos bíblicos provienen de la Reina-Valera 1909, de dominio público. Las oraciones y reflexiones son un apoyo para tu vida de fe y no reemplazan el consejo pastoral, médico ni psicológico.</p>
    </PaginaTexto>
  );
}
