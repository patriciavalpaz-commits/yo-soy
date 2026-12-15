"use client";

// Página de ventas de Yo Soy — compuesta DESDE el kit canónico (components/landing/),
// en el orden de las 10 secciones de 19. Todo el copy sale de docs/copy/landing.md
// (trazado a FICHA-AVATAR.md). Modelo 2 (onboarding-first): todos los CTA → /onboarding.

import { BookOpen, CreditCard, Gift, Lock, MoonStar } from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { Problema } from "@/components/landing/Problema";
import { Agitacion } from "@/components/landing/Agitacion";
import { Solucion } from "@/components/landing/Solucion";
import { AppPorDentro } from "@/components/landing/AppPorDentro";
import { Oferta } from "@/components/landing/Oferta";
import { Testimonios } from "@/components/landing/Testimonios";
import { TESTIMONIOS, TESTIMONIOS_CONTEXTO } from "@/lib/testimonios";
import { AGENDA, REGALOS } from "@/lib/regalos";
import { Garantia } from "@/components/landing/Garantia";
import { Faq } from "@/components/landing/Faq";
import { CtaFinal } from "@/components/landing/CtaFinal";
import { FooterLegal } from "@/components/landing/FooterLegal";
import { AvisoSinConexion, StickyCtaMobile } from "@/components/landing/ui";
import { HeroVisual } from "@/components/app/HeroVisual";
import { Logo } from "@/components/app/Logo";
import { LuzPresenta } from "@/components/app/LuzPresenta";
import { FirmaCreadora } from "@/components/app/FirmaCreadora";
import { Rastreo } from "@/components/app/Rastreo";

const CTA_HREF = "/onboarding";
const CTA_LABEL = "Empezar mi pausa de hoy";

export default function PaginaDeVentas() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] [font-family:var(--font-body)]">
      <Rastreo evento="landing_vista" />
      <AvisoSinConexion />
      {/* 1. HERO */}
      <Hero
        appName="Yo Soy"
        logo={<Logo />}
        loginHref="/entrar"
        loginLabel="Entrar"
        h1Marked="Acuéstate en paz con solo [acento]3 minutos con Dios[/acento]"
        subtitleMarked="La Pausa Yo Soy, para lo que sientes hoy. [b]La Biblia, gratis siempre[/b]."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        socialProof={
          <span className="flex flex-col items-center gap-2 md:items-start">
            <span className="block text-balance text-center text-[13px] md:text-left">
              <Gift size={14} strokeWidth={2.4} className="mr-1 inline align-[-2px] text-[var(--oro-luz)]" aria-hidden="true" />
              <span>Plan anual: <strong className="font-semibold text-[var(--oro-luz)]">7 días gratis + Agenda 2027 de regalo</strong> · te avisamos antes de cobrar</span>
            </span>
          </span>
        }
        visual={<HeroVisual />}
      />

      {/* 2. PROBLEMA */}
      <Problema
        titulo="¿Te pasa esto?"
        preguntas={[
          { icon: MoonStar, textoMarked: "¿Te acuestas con [b]culpa[/b] por no orar ni 5 minutos?" },
          { icon: BookOpen, textoMarked: "¿Abres la Biblia y no sabes qué capítulo leer?" },
          { icon: Lock, textoMarked: "¿Otra app te pidió pagar para [b]leer la Palabra[/b]?" },
          { icon: CreditCard, textoMarked: "¿Te cobraron una prueba gratis sin avisarte?" },
        ]}
      />

      {/* 3. AGITACIÓN */}
      <Agitacion
        frases={[
          "Cada noche sin pausa suma culpa: [acento]365 días[/acento] al año sintiendo tu fe solo de domingo.",
          "Y no es falta de fe: es que [b]no te da la vida[/b] entre trabajo y casa.",
        ]}
        contraste={{
          labelHoy: "Hoy",
          hoy: "Te duermes con el celular en la mano y un nudo en el estómago.",
          labelFuturo: "En 6 meses, si nada cambia",
          futuro: "La misma prisa, y Dios cada vez más lejos.",
        }}
      />

      {/* 4. SOLUCIÓN — el mecanismo bautizado */}
      <Solucion
        tituloMarked="Tu fe, de vuelta en [acento]3 minutos[/acento]"
        mecanismo="La Pausa Yo Soy"
        bigIdeaMarked="No necesitas una hora ni un plan de un año. Necesitas [b]3 pasos cortos, hechos para lo que sientes hoy[/b]."
        pasos={[
          { titulo: "Tu versículo", detalle: "Una palabra para hoy, también en tu pantalla de bloqueo." },
          { titulo: "Tu oración", detalle: "Escrita para cómo te sientes, a partir de la Biblia." },
          { titulo: "Tu reflexión", detalle: "Una frase sencilla para llevar contigo el resto del día." },
        ]}
        ejemplo={
          <figure
            className="rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
            style={{
              border: "1.5px solid transparent",
              background:
                "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 8%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
            }}
          >
            <figcaption className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Así suena tu oración si hoy llegas ansiosa</figcaption>
            <blockquote className="mt-3 text-lg leading-relaxed [font-family:var(--font-display)]">
              «Señor, hoy te entrego lo que me preocupa. No quiero cargarlo sola. Dame tu paz, esa que no depende de que todo salga bien.»
            </blockquote>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">A partir de Filipenses 4:6 · Reina-Valera 1909</p>
          </figure>
        }
        guia={
          <LuzPresenta mensaje="Cada día te acompaño en tu pausa: elijo tu versículo, te ayudo a orar y te recuerdo que no estás sola." />
        }
      />

      {/* 5. LA APP POR DENTRO — capturas REALES de la app (Sesión 5, a 320px para que el texto se lea en el marco) */}
      <AppPorDentro
        tituloMarked="Así se ve [acento]tu pausa diaria[/acento]"
        frames={[
          { src: "/capturas/hoy.png", label: "Tu pantalla de cada día", alt: "Pantalla Hoy: saludo de Luz, versículo en la pantalla de bloqueo y racha de 5 días" },
          { src: "/capturas/oracion.png", label: "Tu oración, hecha para ti", alt: "Oración para la ansiedad con Filipenses 4:6" },
          { src: "/capturas/biblia.png", label: "Tu Biblia, gratis siempre", alt: "Biblia con temas para lo que sientes: ansiedad, paz, descanso, miedo, tristeza y esperanza" },
          { src: "/capturas/bienvenida.png", label: "Te pregunta cómo llegas hoy", alt: "Pregunta del recorrido de inicio: cómo llegas a este momento" },
          { src: "/capturas/planes.png", label: "Tu plan, sin sorpresas", alt: "Pantalla de planes con aviso antes del cobro" },
        ]}
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        despues={<Testimonios tituloAntes="Lo que dicen quienes" tituloAcento="ya la probaron" contexto={TESTIMONIOS_CONTEXTO} items={TESTIMONIOS} />}
        notaCta="La Biblia, gratis siempre · te avisamos antes de cobrar"
      />

      {/* 6. OFERTA — anual primero; la prueba gratis existe solo en el anual (FICHA-MERCADO §4) */}
      <Oferta
        kicker="LA PAUSA YO SOY"
        tituloMarked="Tu paz por menos de [acento]US$0.10 al día[/acento]"
        trialDias={7}
        trialSoloAnual
        regalos={REGALOS.map((g) => ({ titulo: g.titulo, paginas: g.paginas, portada: g.portada }))}
        regaloAnual={{
          titulo: AGENDA.titulo,
          portada: AGENDA.portada,
          detalle: `${AGENDA.paginas} páginas: tu semana ordenada con Dios, la Biblia en un año y tu diario de oración.`,
        }}
        notaPrecio="Precios en dólares (US$). Hotmart te muestra el monto en tu moneda antes de pagar."
        notaGratis={<><strong className="font-semibold text-[var(--text-primary)]">Gratis para siempre, sin plan:</strong> la Biblia Reina-Valera 1909, tu versículo del día y tu pausa diaria con tu racha.</>}
        anual={{
          nombre: "Anual",
          badge: "RECOMENDADO",
          precioMes: "US$2.92",
          totalAnual: "Hotmart te pide tu tarjeta, pero hoy no se cobra nada. US$34.99 al año al terminar tus 7 días gratis.",
          ahorro: "Te ahorras 7 meses",
          ctaLabel: "Empezar mis 7 días gratis",
          ctaHref: "/onboarding?plan=anual",
          features: [
            "Tu oración escrita solo para ti, cada día",
            "Tu versículo del día como fondo del celular",
            "Tus regalos para orar en papel",
          ],
        }}
        mensual={{
          nombre: "Mensual",
          precioMes: "US$6.99",
          ctaLabel: "Empezar con el mensual",
          ctaHref: "/onboarding?plan=mensual",
          features: ["Tu oración escrita solo para ti y tu fondo del día", "Tus regalos para orar en papel", "Sin la Agenda 2027 (es del anual)", "Sin prueba gratis: pagas desde hoy", "Se renueva cada mes", "Cancelas cuando quieras, sin preguntas"],
        }}
      />

      {/* 7. GARANTÍA */}
      <Garantia
        nombre="Garantía de Paz"
        condicionMarked="Si en los 7 días después de tu primer pago Yo Soy no te ayuda a tener tu pausa con Dios, nos escribes y [b]te devolvemos todo[/b]. Sin preguntas."
        pisoLegal="Respaldada por Hotmart · 7 días desde tu primer pago"
        firma={<FirmaCreadora />}
      />

      {/* 8. FAQ — objeciones de la ficha, en orden de fuerza */}
      <Faq
        items={[
          {
            pregunta: "¿Tengo que pagar para leer la Biblia?",
            respuestaMarked:
              "No. La Biblia Reina-Valera 1909 completa, tu versículo del día y tu pausa diaria son [b]gratis para siempre[/b], tengas plan o no. Nunca te pediremos pagar por la Palabra.",
          },
          {
            pregunta: "¿Me van a cobrar sin avisarme? ¿Es seguro?",
            respuestaMarked:
              "No. La prueba de 7 días es solo del plan anual y [b]te avisamos por correo antes del primer cobro[/b]. El pago lo procesa Hotmart, una plataforma segura, y puedes cancelar cuando quieras.",
          },
          {
            pregunta: "No tengo tiempo. ¿De verdad son 3 minutos?",
            respuestaMarked:
              "Sí: 3 pasos de 1 minuto. Los haces al despertar o en la cama antes de dormir, y tu versículo te espera en la pantalla de bloqueo.",
          },
          {
            pregunta: "¿Las oraciones las escribe una inteligencia artificial?",
            respuestaMarked:
              "Con el plan, tu oración de cada día la escribe para ti Claude, una inteligencia artificial, siempre desde un versículo real. [b]La Escritura nunca se cambia[/b] y nunca recibe tu correo ni tus pagos.",
          },
          {
            pregunta: "¿Y si la descargo y la dejo de usar?",
            respuestaMarked:
              "Por eso son solo 3 minutos y una racha que no castiga: si un día fallas, [b]retomas sin culpa[/b].",
          },
        ]}
      />

      {/* 9. CTA FINAL */}
      <CtaFinal
        imagen={{
          src: "/imagenes/vela-noche.jpg",
          alt: "Una vela encendida junto a una Biblia cerrada en la mesita de noche",
          cita: "En paz me acostaré, y asimismo dormiré",
          referencia: "Salmos 4:8 · Reina-Valera 1909",
          posicion: "20% 95%",
        }}
        h2Marked="Esta noche, [acento]duerme en paz[/acento]"
        futurePacingMarked="Imagina acostarte hoy sabiendo que hablaste con Dios, y despertar con su palabra en tu pantalla."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        recap="Garantía de Paz: 7 días después de tu primer pago, te devolvemos todo"
        psMarked="PS: La Biblia es gratis para siempre. Y si eliges el anual, empiezas con [b]7 días gratis y te avisamos antes de cobrar[/b]."
      />

      {/* 10. FOOTER LEGAL — textos finales de la auditoría legal 2026-12-01 (47) */}
      <FooterLegal
        appName="Yo Soy"
        logo={<Logo size={22} />}
        anio={2026}
        soporteEmail="hola@yosoycondios.com"
        enlaces={[
          { label: "Privacidad", href: "/privacidad" },
          { label: "Términos y Condiciones", href: "/terminos" },
          { label: "Reembolsos", href: "/reembolsos" },
          { label: "Cómo se escriben las oraciones", href: "/aviso-ia" },
        ]}
      />

      <StickyCtaMobile labelComercial={CTA_LABEL} href={CTA_HREF} />
    </div>
  );
}
