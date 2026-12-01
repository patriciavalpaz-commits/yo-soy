import { PaginaTexto } from "@/components/app/PaginaTexto";

export const metadata = { title: "Privacidad — Yo Soy" };

export default function Privacidad() {
  return (
    <PaginaTexto titulo="Aviso de privacidad" aviso="Borrador: el texto legal definitivo se revisa antes de empezar a vender.">
      <p>En Yo Soy cuidamos tus datos como cuidaríamos los nuestros. Solo pedimos lo necesario para que la app funcione.</p>
      <h2>Qué datos usamos</h2>
      <p>Tu correo para crear tu cuenta, cómo te sientes cuando lo eliges (para escribir tu oración del día) y tu progreso (tus días seguidos).</p>
      <h2>Qué nunca hacemos</h2>
      <p>No vendemos tus datos ni los compartimos con anunciantes. Tus pagos los procesa Hotmart: nosotros no vemos los datos de tu tarjeta.</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedirnos ver, corregir o borrar tus datos cuando quieras escribiendo a hola@yosoycondios.com.</p>
    </PaginaTexto>
  );
}
