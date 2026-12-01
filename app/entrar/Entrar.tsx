"use client";

// REGISTRO / ENTRADA — blueprint 50 §E: magic link primario, sin contraseñas, con los tres estados
// (enviando · enviado · error) diseñados. Mensajes de error genéricos (anti-enumeración, 26).

import { useState } from "react";
import { useRouter } from "next/navigation";
import { rastrear } from "@/lib/analitica";
import { useEnCliente } from "@/lib/useEnCliente";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Lock, MailCheck } from "lucide-react";
import { Logo } from "@/components/app/Logo";
import { BotonPrincipal, Resalta } from "@/components/onboarding/piezas";
import { VERSION_LEGAL } from "@/lib/legal";
import { correoValido, enviarEnlaceDeAcceso, verificarCodigo } from "@/lib/acceso";
import { guardarIntencion, urlCheckout } from "@/lib/checkout";
import { leerRespuestas } from "@/lib/onboarding";

type Contexto = "anual" | "mensual" | "gratis" | "comprador";
type Estado = "inicial" | "enviando" | "enviado" | "error" | "espera" | "no-configurado";
type EstadoCodigo = "inicial" | "verificando" | "invalido" | "fallo";

const TEXTOS: Record<Contexto, { titulo: React.ReactNode; porque: string }> = {
  anual: {
    titulo: (
      <>
        Activa tus <Resalta>7 días gratis</Resalta>
      </>
    ),
    porque: "Con tu cuenta guardamos tu pausa y tu racha, y te avisamos por correo antes de cualquier cobro.",
  },
  mensual: {
    titulo: (
      <>
        Guarda tu <Resalta>pausa diaria</Resalta>
      </>
    ),
    porque: "Con tu cuenta guardamos tu pausa y tu racha en cualquier celular.",
  },
  gratis: {
    titulo: (
      <>
        Guarda tu pausa, <Resalta>gratis</Resalta>
      </>
    ),
    porque: "Tu Biblia y tu versículo del día, gratis para siempre. La cuenta solo sirve para guardar tu progreso.",
  },
  comprador: {
    titulo: (
      <>
        Entra a tu <Resalta>pausa</Resalta>
      </>
    ),
    porque: "Si ya compraste, usa el mismo correo de tu compra en Hotmart.",
  },
};

function contextoDe(plan: string | null): Contexto {
  return plan === "anual" || plan === "mensual" || plan === "gratis" ? plan : "comprador";
}

export function Entrar() {
  const reduce = useReducedMotion();
  const enCliente = useEnCliente();
  const parametros = useSearchParams();
  const contexto = contextoDe(parametros.get("plan"));
  const nombre = enCliente ? (leerRespuestas()?.nombre ?? "") : "";
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<Estado>("inicial");
  const [tocado, setTocado] = useState(false);
  // Consentimiento (47 / Ley 1581 / LFPDPPP / LGPD): dos casillas separadas, nunca premarcadas.
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const [faltaAceptar, setFaltaAceptar] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [estadoCodigo, setEstadoCodigo] = useState<EstadoCodigo>("inicial");
  const router = useRouter();
  const enlaceVencido = parametros.get("enlace") === "vencido";
  // Única vuelta permitida además de /app: el panel de la dueña (lista cerrada, nunca una URL libre).
  const volver = parametros.get("volver") === "/admin" ? "/admin" : null;

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (estadoCodigo === "verificando") return;
    setEstadoCodigo("verificando");
    const res = await verificarCodigo(correo, codigo);
    if (res.ok) {
      await fetch("/api/consentimiento", { method: "POST" }).catch(() => undefined);
      // Si eligió un plan de pago, sigue directo a la página de pago de Hotmart con su correo.
      const pago = contexto === "anual" || contexto === "mensual" ? urlCheckout(contexto, correo.trim().toLowerCase()) : null;
      if (volver) router.push(volver);
      else if (pago) {
        rastrear("checkout_iniciado", { plan_elegido: contexto });
        window.location.href = pago;
      } else router.push("/app");
      return;
    }
    setEstadoCodigo(res.motivo);
  };

  const valido = correoValido(correo);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setTocado(true);
    if (!valido || estado === "enviando") return;
    if (!aceptaTerminos || !aceptaDatos) {
      setFaltaAceptar(true);
      return;
    }
    setEstado("enviando");
    if (contexto === "anual" || contexto === "mensual") guardarIntencion(contexto);
    else if (contexto === "gratis") guardarIntencion(null);
    const res = await enviarEnlaceDeAcceso(correo, volver, VERSION_LEGAL);
    setEstado(res.ok ? "enviado" : res.motivo === "no-configurado" ? "no-configurado" : res.motivo === "espera" ? "espera" : "error");
  };

  const t = TEXTOS[contexto];
  const entrar = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.06 * i, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{ background: "radial-gradient(70% 35% at 100% 0%, color-mix(in oklab, var(--accent-2) 18%, transparent), transparent 70%), var(--bg)" }}
      />
      <motion.div {...entrar(0)} className="pt-6">
        <Link href="/" className="inline-flex items-center gap-2 text-base font-semibold">
          <Logo /> Yo Soy
        </Link>
      </motion.div>

      {estado === "enviado" ? (
        <motion.section {...entrar(1)} className="mt-16 text-center" aria-live="polite">
          <MailCheck size={48} color="var(--accent)" className="mx-auto" aria-hidden="true" />
          <h1 className="mt-6 text-3xl font-semibold [font-family:var(--font-display)]">Revisa tu correo</h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Te enviamos tu acceso a <strong className="font-semibold text-[var(--text-primary)]">{correo}</strong>. Toca el enlace del correo,
            o escribe aquí el código que viene en él.
          </p>
          <form onSubmit={confirmar} noValidate className="mt-8 text-left">
            <label htmlFor="codigo" className="text-sm font-semibold">
              ¿Recibiste un código? Escríbelo aquí
            </label>
            <input
              id="codigo"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value.replace(/\D/g, ""));
                if (estadoCodigo !== "verificando") setEstadoCodigo("inicial");
              }}
              aria-invalid={estadoCodigo === "invalido"}
              aria-describedby="ayuda-codigo"
              placeholder="000000"
              className="mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_15%,transparent)] bg-[var(--surface)] px-4 text-center text-2xl tracking-[0.4em] tabular-nums focus:border-[var(--accent)] focus:outline-none aria-[invalid=true]:border-[var(--error)]"
            />
            <p id="ayuda-codigo" role="status" className="mt-2 min-h-5 text-sm text-[var(--error)]">
              {estadoCodigo === "invalido" && "Ese código no coincide o ya venció. Revisa el último correo o pide uno nuevo."}
              {estadoCodigo === "fallo" && "No pudimos comprobar el código. Revisa tu conexión e intenta otra vez."}
            </p>
            <div className="mt-4">
              <BotonPrincipal tipo="submit" deshabilitado={estadoCodigo === "verificando"}>
                {estadoCodigo === "verificando" ? "Entrando…" : "Entrar a mi pausa"}
              </BotonPrincipal>
            </div>
            <button
              type="button"
              onClick={() => {
                setEstado("inicial");
                setCodigo("");
                setEstadoCodigo("inicial");
              }}
              className="mx-auto mt-3 flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--text-secondary)] underline-offset-4 hover:underline"
            >
              Usar otro correo o pedir otro código
            </button>
          </form>
        </motion.section>
      ) : (
        <form onSubmit={enviar} noValidate className="flex flex-1 flex-col">
          {nombre && contexto !== "comprador" && (
            <motion.p {...entrar(1)} className="mt-12 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
              {nombre}, un paso más
            </motion.p>
          )}
          <motion.h1
            {...entrar(1)}
            className={`${nombre && contexto !== "comprador" ? "mt-2" : "mt-12"} text-balance text-3xl font-semibold leading-tight tracking-tight [font-family:var(--font-display)]`}
          >
            {t.titulo}
          </motion.h1>
          <motion.p {...entrar(2)} className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            {t.porque}
          </motion.p>

          <motion.div {...entrar(3)} className="mt-8">
            <label htmlFor="correo" className="text-sm font-semibold">
              Tu correo
            </label>
            <input
              id="correo"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                if (estado !== "inicial" && estado !== "enviando") setEstado("inicial");
              }}
              onBlur={() => setTocado(true)}
              aria-invalid={tocado && !valido}
              aria-describedby="ayuda-correo"
              placeholder="tu@correo.com"
              className="mt-2 h-14 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_15%,transparent)] bg-[var(--surface)] px-4 text-lg placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none aria-[invalid=true]:border-[var(--error)]"
            />
            <p id="ayuda-correo" className="mt-2 min-h-5 text-sm text-[var(--error)]" aria-live="polite">
              {tocado && correo && !valido ? "Revisa tu correo: parece que le falta algo (por ejemplo, la @)." : ""}
            </p>
          </motion.div>

          <motion.fieldset {...entrar(4)} className="mt-2 flex flex-col gap-2">
            <legend className="sr-only">Tu permiso para usar Yo Soy</legend>
            {[
              {
                id: "acepta-terminos",
                marcado: aceptaTerminos,
                cambiar: setAceptaTerminos,
                texto: (
                  <>
                    Tengo 18 años o más y acepto los{" "}
                    <Link href="/terminos" className="font-semibold text-[var(--accent)] underline underline-offset-2">Términos</Link> y el{" "}
                    <Link href="/privacidad" className="font-semibold text-[var(--accent)] underline underline-offset-2">Aviso de privacidad</Link>.
                  </>
                ),
              },
              {
                id: "acepta-datos",
                marcado: aceptaDatos,
                cambiar: setAceptaDatos,
                texto: <>Autorizo que Yo Soy guarde cómo me siento y mis pausas de oración para preparar mi pausa de cada día.</>,
              },
            ].map((c) => (
              <label key={c.id} htmlFor={c.id} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-snug text-[var(--text-secondary)]">
                <input
                  id={c.id}
                  type="checkbox"
                  checked={c.marcado}
                  onChange={(ev) => {
                    c.cambiar(ev.target.checked);
                    setFaltaAceptar(false);
                  }}
                  className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
                />
                <span>{c.texto}</span>
              </label>
            ))}
            {faltaAceptar && (
              <p role="alert" className="text-sm text-[var(--error)]">
                Para crear tu cuenta, marca las dos casillas. Puedes leer los textos antes tocando los enlaces.
              </p>
            )}
          </motion.fieldset>

          {enlaceVencido && estado === "inicial" && (
            <p role="alert" className="mt-2 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 py-3 text-sm">
              Ese enlace ya se usó o venció. Escribe tu correo y te mandamos uno nuevo.
            </p>
          )}
          {estado === "espera" && (
            <p role="alert" className="mt-2 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 py-3 text-sm">
              Ya te enviamos un correo hace poco. Espera un minuto y vuelve a intentarlo, o revisa tu bandeja y la carpeta de spam.
            </p>
          )}
          {estado === "error" && (
            <p role="alert" className="mt-2 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 py-3 text-sm">
              No pudimos enviar el enlace. Revisa tu correo e intenta de nuevo en un momento.
            </p>
          )}
          {estado === "no-configurado" && (
            <p role="status" className="mt-2 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 py-3 text-sm leading-relaxed">
              Estamos terminando de preparar el acceso por correo. Tu pausa de hoy ya quedó guardada en este celular, y muy pronto podrás crear tu cuenta aquí.{" "}
              <Link href="/app" className="font-semibold text-[var(--accent)] underline underline-offset-4">
                Mientras tanto, entra a tu app
              </Link>
            </p>
          )}

          <motion.div {...entrar(5)} className="mt-auto pt-8">
            <BotonPrincipal tipo="submit" deshabilitado={estado === "enviando"}>
              {estado === "enviando" ? "Enviando tu enlace…" : "Enviarme mi enlace de acceso"}
            </BotonPrincipal>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-[var(--text-secondary)]">
              <Lock size={14} aria-hidden="true" />
              Sin contraseñas: te llega un enlace y un código de un solo uso
            </p>
          </motion.div>
        </form>
      )}
    </main>
  );
}
