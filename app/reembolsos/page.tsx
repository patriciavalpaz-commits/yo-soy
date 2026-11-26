import { PaginaTexto } from "@/components/app/PaginaTexto";

export const metadata = { title: "Reembolsos — Yo Soy" };

export default function Reembolsos() {
  return (
    <PaginaTexto titulo="Política de reembolsos" aviso="Borrador: el texto legal definitivo se revisa antes de empezar a vender.">
      <h2>La Garantía de Paz</h2>
      <p>Tienes 15 días de garantía en tu primer pago. Si Yo Soy no te ayuda a tener tu pausa con Dios, nos escribes y te devolvemos todo, sin preguntas.</p>
      <h2>Cómo pedirlo</h2>
      <p>Escríbenos a soporte@yosoy.app o pide el reembolso directamente desde tu compra en Hotmart, dentro del plazo de garantía.</p>
      <h2>Renovaciones</h2>
      <p>La garantía aplica al primer pago. Las renovaciones no se reembolsan, pero puedes cancelar en cualquier momento para que no vuelva a cobrarse.</p>
    </PaginaTexto>
  );
}
