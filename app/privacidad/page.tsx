import Link from "next/link";
import { PaginaTexto } from "@/components/app/PaginaTexto";
import { CORREO_LEGAL, FECHA_LEGAL, RESPONSABLE } from "@/lib/legal";

export const metadata = { title: "Aviso de privacidad — Yo Soy" };

// Describe LA APP REAL (auditoría legal 2026-12-01, archivo 47): qué datos guarda el código, quién los procesa y cómo
// se borran. Si cambia algo de esto en la app, se actualiza aquí, se sube VERSION_LEGAL y se avisa por correo.
export default function Privacidad() {
  return (
    <PaginaTexto titulo="Aviso de privacidad" actualizado={FECHA_LEGAL}>
      <p>
        En Yo Soy cuidamos tus datos como cuidaríamos los nuestros. Aquí te contamos, sin letra chica, qué guardamos, para qué, con quién
        trabajamos y cómo puedes borrarlo todo cuando quieras.
      </p>

      <h2>Quién es responsable de tus datos</h2>
      <p>
        {RESPONSABLE}, persona natural con residencia en los Estados Unidos, creadora de Yo Soy. Para cualquier tema de privacidad escríbenos a{" "}
        <a href={`mailto:${CORREO_LEGAL}`}>{CORREO_LEGAL}</a>.
      </p>

      <h2>Qué datos guardamos y para qué</h2>
      <ul>
        <li>
          <strong>Tu correo</strong>: para crear tu cuenta y enviarte tu enlace de acceso, el aviso antes del primer cobro, mensajes sobre tu plan y, mientras lo tengas activado, un recordatorio diario a la hora de tu momento (lo apagas en un toque desde el correo o en Yo › Tu pausa).
        </li>
        <li>
          <strong>Tu nombre</strong> (si nos lo das): para llamarte por él en tu pausa. <strong>Tu zona horaria</strong>: para que el recordatorio te llegue a tu hora.
        </li>
        <li>
          <strong>Tus respuestas del recorrido de inicio y cómo llegas cada día</strong> (por ejemplo, ansiosa o en paz), lo que más te pesa y tu
          momento del día: para elegir tu versículo y tu oración.
        </li>
        <li>
          <strong>Tus pausas</strong> (qué día oraste y cómo llegabas): para tu racha y tus logros.
        </li>
        <li>
          <strong>Tu plan</strong>: si estás en prueba, pagando o cancelaste, y hasta cuándo tienes acceso. Lo recibimos de Hotmart cuando compras.
        </li>
        <li>
          <strong>Datos de tu compra que nos envía Hotmart</strong>: correo, número de transacción, monto, comisiones y, si llegaste por una
          afiliada o un anuncio, de dónde llegaste. Nunca vemos los datos de tu tarjeta.
        </li>
        <li>
          <strong>Datos de uso de la app</strong>: qué pantallas del recorrido se ven, cuándo se completa una pausa y errores técnicos, con un
          identificador al azar. Los usamos solo para mejorar Yo Soy.
        </li>
        <li>
          <strong>Tu respuesta si cancelas</strong> (por qué te vas): para mejorar.
        </li>
        <li>
          <strong>Tu autorización</strong>: la fecha y la versión de estos textos que aceptaste.
        </li>
      </ul>
      <p>
        Tus versículos guardados y tus preferencias de lectura se quedan solo en tu celular. No pedimos tu teléfono, tu ubicación ni tu fecha de
        nacimiento.
      </p>

      <h2>Datos sensibles y tu permiso</h2>
      <p>
        Cómo te sientes y tu vida de fe son datos sensibles. Solo los guardamos con tu autorización expresa, que das al crear tu cuenta marcando
        una casilla aparte (nunca viene marcada). Los usamos únicamente para preparar tu pausa, nunca para publicidad.
      </p>

      <h2>Con quién trabajamos</h2>
      <p>Para que Yo Soy funcione usamos estos servicios, que procesan tus datos solo para lo que te indicamos:</p>
      <ul>
        <li>
          <strong>Supabase</strong>: base de datos y acceso a tu cuenta. Tus datos se guardan en servidores en São Paulo, Brasil.
        </li>
        <li>
          <strong>Vercel</strong>: aloja la app y la página (Estados Unidos).
        </li>
        <li>
          <strong>Resend</strong>: envía los correos de acceso y avisos, y recibe los mensajes que nos escribes (Estados Unidos).
        </li>
        <li>
          <strong>Anthropic</strong> (Claude): con el plan completo, escribe tu oración y tu reflexión del día. Recibe solo tu nombre, cómo
          llegas, lo que más te pesa, tu momento del día y lo que escribiste si elegiste &quot;otra cosa&quot;; no la usa para entrenar sus
          modelos (Estados Unidos).
        </li>
        <li>
          <strong>Hotmart</strong>: procesa tus pagos, tu suscripción, cancelaciones y reembolsos, bajo sus propias políticas.
        </li>
        <li>
          <strong>Google (Gmail)</strong>: el buzón donde la creadora lee y responde los mensajes que llegan a {CORREO_LEGAL}.
        </li>
      </ul>
      <p>
        Al usar estos servicios, tus datos pueden guardarse o procesarse fuera de tu país (Brasil y Estados Unidos). Lo hacemos solo para darte
        el servicio y bajo sus condiciones de seguridad.
      </p>
      <p>
        <strong>La única inteligencia artificial que recibe datos tuyos es Anthropic</strong>, y solo lo indicado arriba para escribir tu oración del día; no los usa para entrenar sus modelos. No vendemos tus datos ni los compartimos con anunciantes.
      </p>

      <h2>Cookies y almacenamiento</h2>
      <p>
        Usamos solo lo necesario para que la app funcione: una cookie para mantener tu sesión abierta y el almacenamiento de tu celular para tu
        progreso y tus preferencias. No usamos cookies de publicidad ni herramientas de rastreo de otras empresas. Si algún día lo hiciéramos, te
        pediríamos permiso antes y actualizaríamos este aviso.
      </p>

      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Mientras tengas tu cuenta. Si la eliminas, borramos al momento tu correo, tus respuestas, tus pausas, tu plan y tu autorización. Los
        registros de pago se conservan sin tu nombre ni tu correo, porque la ley nos obliga a guardarlos para impuestos y contabilidad. Hotmart
        conserva los suyos según su propia política.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir ver, corregir, llevarte o borrar tus datos, y retirar tu autorización cuando quieras. Para borrarlo todo tú misma: en la
        app, entra a <strong>Yo › Tu cuenta › Eliminar mi cuenta y mis datos</strong>. Para lo demás, escríbenos a{" "}
        <a href={`mailto:${CORREO_LEGAL}`}>{CORREO_LEGAL}</a> y te respondemos en un máximo de 15 días. Si retiras tu autorización sobre cómo
        te sientes y tu vida de fe, ya no podremos preparar tu pausa personalizada.
      </p>
      <p>
        Si vives en México, Colombia, Brasil, Argentina, Chile, Perú u otro país con ley de protección de datos, también puedes acudir a la
        autoridad de tu país.
      </p>

      <h2>Edad mínima</h2>
      <p>Yo Soy es para personas de 18 años o más. No recopilamos a sabiendas datos de menores.</p>

      <h2>Cambios a este aviso</h2>
      <p>
        Si cambiamos algo importante, te lo avisamos por correo antes de que aplique y lo verás aquí con la nueva fecha. También puedes leer
        nuestros <Link href="/terminos">Términos</Link>.
      </p>
    </PaginaTexto>
  );
}
