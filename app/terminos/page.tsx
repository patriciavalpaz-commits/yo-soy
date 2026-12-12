import Link from "next/link";
import { PaginaTexto } from "@/components/app/PaginaTexto";
import { CORREO_LEGAL, FECHA_LEGAL, RESPONSABLE } from "@/lib/legal";

export const metadata = { title: "Términos y condiciones — Yo Soy" };

// Coherentes con lo que la app hace HOY (auditoría legal 2026-12-01): precios y prueba de FICHA-MERCADO, garantía de
// 7 días desde el primer pago, cancelación por Hotmart desde Yo › Mi plan, aviso por correo solo antes del PRIMER cobro.
export default function Terminos() {
  return (
    <PaginaTexto titulo="Términos y condiciones" actualizado={FECHA_LEGAL}>
      <p>
        Estos son los acuerdos para usar Yo Soy. Los escribimos en lenguaje sencillo. Al crear tu cuenta o pagar un plan, los aceptas.
      </p>

      <h2>Quién ofrece Yo Soy</h2>
      <p>
        Yo Soy es creado por {RESPONSABLE}, persona natural con residencia en los Estados Unidos. Contacto: <a href={`mailto:${CORREO_LEGAL}`}>{CORREO_LEGAL}</a>.
      </p>

      <h2>Qué es Yo Soy</h2>
      <p>
        Una app web para tener una pausa diaria de unos 3 minutos con Dios: un versículo, una oración y una reflexión según cómo llegas, tu racha
        y fondos para tu celular. También incluye la Biblia Reina-Valera 1909 completa.
      </p>

      <h2>Qué NO es Yo Soy</h2>
      <p>
        Yo Soy acompaña tu vida de oración, pero no reemplaza a tu iglesia, a un consejero ni a un profesional de la salud. No da consejo
        médico, psicológico, legal ni financiero. Si estás pasando por una crisis o piensas en hacerte daño, busca ayuda de inmediato en los
        servicios de emergencia o una línea de ayuda de tu país.
      </p>

      <h2>Lo que siempre es gratis</h2>
      <p>
        La Biblia Reina-Valera 1909 completa, tu versículo del día y tu pausa diaria (con la oración de siempre, la reflexión y tu racha) son
        gratis para siempre, tengas o no un plan de pago. El plan suma la oración escrita solo para ti cada día, un fondo nuevo cada día y los
        regalos.
      </p>

      <h2>Planes de pago y renovación automática</h2>
      <ul>
        <li>
          <strong>Plan anual: US$34.99 al año.</strong> Empieza con 7 días de prueba gratis. Te avisamos por correo antes del primer cobro. Si
          no cancelas antes de que termine la prueba, se cobra el año completo, y después se renueva automáticamente cada año al precio vigente.
        </li>
        <li>
          <strong>Plan mensual: US$6.99 al mes.</strong> Sin prueba gratis: se cobra desde el primer día y se renueva automáticamente cada mes.
        </li>
      </ul>
      <p>
        Los pagos los procesa Hotmart, que puede mostrarte el precio en tu moneda local y aplicar impuestos según tu país. Si alguna vez
        cambiamos el precio, te avisaremos por correo antes de que se aplique a tu plan.
      </p>

      <h2>Cómo cancelar</h2>
      <p>
        Cuando quieras, sin preguntas: en la app entra a <strong>Yo › Mi plan › Cancelar mi plan</strong>, y te llevamos a Hotmart (donde
        pagaste), en Mis compras › Yo Soy › Cancelar suscripción. Si cancelas, no se te vuelve a cobrar y conservas el acceso hasta el final del
        periodo que ya pagaste. Si cancelas durante la prueba gratis, no se te cobra nada.
      </p>

      <h2>Garantía y reembolsos</h2>
      <p>
        Tienes 7 días desde tu primer pago para pedir el reembolso total, sin preguntas. Todo el detalle está en la{" "}
        <Link href="/reembolsos">Política de reembolsos</Link>.
      </p>

      <h2>Tu cuenta</h2>
      <p>
        Yo Soy es para personas de 18 años o más. Entras con tu correo, sin contraseña: el enlace y el código que te enviamos son personales, no
        los compartas. Puedes eliminar tu cuenta cuando quieras desde Yo › Tu cuenta.
      </p>

      <h2>Contenido y uso permitido</h2>
      <p>
        Los textos bíblicos son de la Reina-Valera 1909, de dominio público, y se muestran sin cambios. Las oraciones, reflexiones, imágenes,
        diseños y el nombre Yo Soy pertenecen a su creadora. Puedes usarlos para tu vida personal de fe —por ejemplo, poner un fondo en tu
        celular o compartir un versículo—, pero no venderlos, copiar la app ni usarla para fines comerciales.
      </p>
      <p>
        No está permitido intentar entrar a cuentas ajenas, saltarse los pagos, copiar el contenido de forma automática ni dañar el servicio. Si
        alguien lo hace, podemos suspender o cerrar su cuenta.
      </p>

      <h2>Disponibilidad y responsabilidad</h2>
      <p>
        Trabajamos para que Yo Soy esté disponible siempre, pero puede haber pausas por mantenimiento o fallas de los servicios que usamos.
        Yo Soy se ofrece tal como está. En la medida en que la ley lo permita, nuestra responsabilidad total por cualquier reclamo se limita a lo
        que pagaste en los últimos 12 meses. Nada de esto limita los derechos que te da la ley de protección al consumidor de tu país.
      </p>

      <h2>Cambios a estos términos</h2>
      <p>Si cambiamos algo importante, te avisaremos por correo antes de que aplique y lo verás aquí con la nueva fecha.</p>

      <h2>Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos de América. Si tenemos un desacuerdo, primero escríbenos: casi todo se
        resuelve conversando. Esto no te quita los derechos que te dé la ley de tu país como consumidora.
      </p>

      <p>
        Lee también nuestro <Link href="/privacidad">Aviso de privacidad</Link> y <Link href="/aviso-ia">cómo se escriben tus oraciones</Link>.
      </p>
    </PaginaTexto>
  );
}
