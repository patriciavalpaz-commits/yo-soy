import { PaginaTexto } from "@/components/app/PaginaTexto";

export const metadata = { title: "Reembolsos — Yo Soy" };

export default function Reembolsos() {
  return (
    <PaginaTexto titulo="Política de reembolsos" aviso="Borrador: el texto legal definitivo se revisa antes de empezar a vender.">
      <h2>La Garantía de Paz</h2>
      <p>Tienes 7 días de garantía desde tu primer pago (en el plan anual, el primer pago llega al terminar tus 7 días de prueba gratis). Si Yo Soy no te ayuda a tener tu pausa con Dios, nos escribes y te devolvemos todo, sin preguntas.</p>
      <h2>Cómo pedirlo</h2>
      <p>Dentro de esos 7 días, pídelo en Hotmart (donde pagaste): entra a consumer.hotmart.com con el correo de tu compra y ve a Mis compras › Yo Soy › Solicitar reembolso. También lo encuentras en la app, en Yo › Mi plan. Si algo no te funciona, escríbenos a hola@yosoycondios.com.</p>
      <h2>Renovaciones</h2>
      <p>La garantía aplica al primer pago. Las renovaciones no se reembolsan, pero puedes cancelar en cualquier momento para que no vuelva a cobrarse.</p>
    </PaginaTexto>
  );
}
