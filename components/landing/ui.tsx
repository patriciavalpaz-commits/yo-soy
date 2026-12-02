'use client';

// KIT DE LANDING — ui.tsx
// Piezas compartidas de las 10 secciones. La estructura premium vive AQUÍ
// (chips 44px, hairline degradada, checkmarks custom, sticky CTA con safe-area,
// alternancia base/elevado, reveal con reduced-motion): las secciones componen,
// no re-estilan. Consume SOLO los tokens de tokens.css.

import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import { Check, LoaderCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/* ── <Accent> — la palabra que vende, en el acento del kit ─────────────────── */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="font-medium italic text-[var(--accent)]">{children}</span>;
}

/* ── <Kicker> — caps 12px/600 tracking +0.08em en acento (máx 1 por sección) ── */
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
      {children}
    </p>
  );
}

/* ── <IconChip> — ícono SVG 22px dentro de chip 44px (55: jamás emoji) ──────
   tone 'accent' para secciones cálidas · 'muted' para íconos de dolor (§2:
   neutro apagado, nunca checks verdes). La FORMA la decide --radius-button:
   una sola forma de chip por página. */
export function IconChip({ icon: Icono, tone = 'accent' }: { icon: LucideIcon; tone?: 'accent' | 'muted' }) {
  const acento = tone === 'accent';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] border ${
        acento
          ? 'relieve-tile border-transparent'
          : 'relieve-crema border-transparent'
      }`}
    >
      <Icono size={22} strokeWidth={2} color={acento ? 'var(--accent)' : 'var(--text-secondary)'} aria-hidden="true" />
    </span>
  );
}

/* ── <Hairline> — borde degradado 1-2px, técnica padding-box/border-box (49 §13).
   Señal de "esto importa": máx 1-3 usos por página (plan recomendado, garantía,
   chip del mecanismo). emphasis = EL elemento de la vista (2px, acento 55%). ── */
export function Hairline({
  emphasis = false,
  surface = 'surface',
  className = '',
  children,
}: {
  emphasis?: boolean;
  surface?: 'surface' | 'surface-2' | 'bg';
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-[var(--radius-card)] ${className}`}
      style={{
        border: `${emphasis ? 2 : 1}px solid transparent`,
        background:
          `linear-gradient(var(--${surface}), var(--${surface})) padding-box, ` +
          `linear-gradient(135deg, color-mix(in oklab, var(--accent) ${emphasis ? 55 : 40}%, transparent), color-mix(in oklab, var(--accent) 15%, transparent) 60%) border-box`,
      }}
    >
      {children}
    </div>
  );
}

/* ── <CheckCustom> — círculo acento 12% + check SVG (55 repertorio #9).
   Nunca el ✓ del sistema ni emoji. ── */
export function CheckCustom() {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
    >
      <Check size={13} strokeWidth={2.5} color="var(--accent)" aria-hidden="true" />
    </span>
  );
}

/* ── <SectionShell> — ritmo vertical y alternancia base↔elevado (55 T1).
   64px mobile / 96px desktop; compacta (garantía) 48/64. flush pega las
   secciones que son UN movimiento visual (problema+agitación). ── */
export function SectionShell({
  id,
  elevacion = 'base',
  compacta = false,
  flush = 'none',
  ariaLabel,
  className = '',
  children,
}: {
  id?: string;
  elevacion?: 'base' | 'elevada';
  compacta?: boolean;
  flush?: 'none' | 'top' | 'bottom';
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  const pt = flush === 'top' ? 'pt-0' : compacta ? 'pt-12 md:pt-16' : 'pt-16 md:pt-24';
  const pb = flush === 'bottom' ? 'pb-8 md:pb-10' : compacta ? 'pb-12 md:pb-16' : 'pb-16 md:pb-24';
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`${elevacion === 'elevada' ? 'bg-[var(--surface)]' : ''} ${pt} ${pb} ${className}`}
    >
      <div className="mx-auto w-full max-w-[1140px] px-5">{children}</div>
    </section>
  );
}

/* ── useReveal — variants de entrada whileInView con stagger, UNA sola vez,
   reduced-motion respetado (movimiento fuera, fade dentro — 55 T4). ── */
export function useReveal(stagger = 0.07): { contenedor: Variants; item: Variants } {
  const reduce = useReducedMotion();
  return {
    contenedor: {
      hidden: {},
      visible: { transition: { staggerChildren: reduce ? 0 : stagger } },
    },
    item: {
      hidden: { opacity: 0, y: reduce ? 0 : 20 },
      visible: { opacity: 1, y: 0, transition: { duration: reduce ? 0.2 : 0.45, ease: [0.16, 1, 0.3, 1] } },
    },
  };
}

/* Props estándar para el contenedor con reveal — evita repetir en cada sección. */
export const VIEWPORT_ONCE = { once: true, amount: 0.2 } as const;

/* ── useEnvio — estado de espera al navegar (extensión Yo Soy, h1): el toque da señal inmediata
   y bloquea el doble toque; se libera al volver atrás (pageshow) o a los 8s. Anclas (#) no esperan. ── */
export function useEnvio(href: string): { pendiente: boolean; fallo: boolean; alTocar: (e: React.MouseEvent) => void } {
  const [pendiente, setPendiente] = useState(false);
  // Si no hay internet o el destino no abrió en 8 s, se dice qué pasó y qué hacer (nunca en silencio).
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    const liberar = () => setPendiente(false);
    const volvioLaSenal = () => setFallo(false);
    window.addEventListener('pageshow', liberar);
    window.addEventListener('online', volvioLaSenal);
    return () => {
      window.removeEventListener('pageshow', liberar);
      window.removeEventListener('online', volvioLaSenal);
      liberar();
    };
  }, []);
  useEffect(() => {
    if (!pendiente) return;
    const t = setTimeout(() => {
      setPendiente(false);
      setFallo(true);
    }, 8000);
    return () => clearTimeout(t);
  }, [pendiente]);
  const alTocar = (e: React.MouseEvent) => {
    if (href.startsWith('#')) return;
    if (pendiente) {
      e.preventDefault();
      return;
    }
    if (!navigator.onLine) {
      e.preventDefault();
      setFallo(true);
      return;
    }
    setFallo(false);
    setPendiente(true);
  };
  return { pendiente, fallo, alTocar };
}

/** Aviso bajo un botón cuando abrir el destino falló (sin internet o tardó demasiado). */
export function AvisoEnvio({ visible }: { visible: boolean }) {
  return (
    <p aria-live="polite" className={visible ? 'mt-2 text-center text-[13px] font-semibold text-[var(--text-primary)]' : 'sr-only'}>
      {visible ? 'No pudimos abrir tu pausa. Revisa tu conexión y toca de nuevo.' : ''}
    </p>
  );
}

/** Aviso discreto cuando el celular pierde la señal mientras lee la página. */
export function AvisoSinConexion() {
  const [sinConexion, setSinConexion] = useState(false);
  useEffect(() => {
    const actualizar = () => setSinConexion(!navigator.onLine);
    actualizar();
    window.addEventListener('online', actualizar);
    window.addEventListener('offline', actualizar);
    return () => {
      window.removeEventListener('online', actualizar);
      window.removeEventListener('offline', actualizar);
    };
  }, []);
  if (!sinConexion) return null;
  return (
    <p role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-[420px] rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--oro-luz)_35%,transparent)] bg-[var(--noche-2)] px-4 py-3 text-center text-[14px] font-semibold text-[var(--on-noche)] shadow-[var(--shadow-2)] md:bottom-6">
      Sin conexión. Cuando vuelva la señal, toca el botón de nuevo.
    </p>
  );
}

export function Esperando() {
  return <LoaderCircle size={16} className="mr-2 animate-spin motion-reduce:animate-none" aria-hidden="true" />;
}

/* ── <CtaButton> — el CTA vivo del kit: ≥52px, whileTap 0.97, sombra tintada.
   El texto sobre acento usa --bg: si tu FICHA-ARTE rompe el contraste AA ahí,
   ajusta los tokens, no el componente. ── */
export function CtaButton({
  href,
  children,
  alto = 52,
  fullMobile = true,
}: {
  href: string;
  children: ReactNode;
  alto?: 52 | 56;
  fullMobile?: boolean;
}) {
  const { pendiente, fallo, alTocar } = useEnvio(href);
  return (
    <>
    <motion.a
      whileTap={{ scale: 0.97 }}
      href={href}
      onClick={alTocar}
      aria-busy={pendiente}
      data-cta=""
      className={`inline-flex items-center justify-center rounded-[var(--radius-button)] [background:var(--cta-bg)] px-8 text-[17px] font-semibold text-[var(--on-accent)] shadow-[var(--relieve-cta)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5 [touch-action:manipulation] ${
        alto === 56 ? 'h-14' : 'h-[52px]'
      } ${fullMobile ? 'w-full sm:w-auto' : ''}`}
    >
      {pendiente && <Esperando />}
      {children}
    </motion.a>
    <AvisoEnvio visible={fallo} />
    </>
  );
}

/* ── <StickyCtaMobile> — barra fija inferior SOLO mobile (55 T2).
   Aparece cuando el hero sale del viewport; se oculta frente a la oferta y al
   CTA final; safe-area respetada. DOS estados (T2): antes de ver la oferta el
   botón hace scroll a #oferta ("ver precios"); después de verla, cambia al CTA
   comercial — nunca saltar una oferta que la persona todavía no vio. */
export function StickyCtaMobile({
  labelComercial,
  href,
  labelPre = 'Ver plan y precios',
  heroId = 'hero',
  ofertaId = 'oferta',
  ctaFinalId = 'cta-final',
}: {
  labelComercial: string;
  href: string;
  labelPre?: string;
  heroId?: string;
  ofertaId?: string;
  ctaFinalId?: string;
}) {
  const reduce = useReducedMotion();
  const [heroVisible, setHeroVisible] = useState(true);
  const [ofertaVisible, setOfertaVisible] = useState(false);
  const [ofertaVista, setOfertaVista] = useState(false);
  const [finalVisible, setFinalVisible] = useState(false);
  // Cualquier botón propio de una sección (data-cta) a la vista: la barra fija se esconde para no duplicarlo.
  const [ctaPropioVisible, setCtaPropioVisible] = useState(false);

  useEffect(() => {
    const observar = (id: string, onChange: (visible: boolean) => void): IntersectionObserver | null => {
      const el = document.getElementById(id);
      if (!el) return null;
      const io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (e) onChange(e.isIntersecting);
        },
        { threshold: 0.1 }
      );
      io.observe(el);
      return io;
    };
    const a = observar(heroId, setHeroVisible);
    const b = observar(ofertaId, (v) => {
      setOfertaVisible(v);
      if (v) setOfertaVista(true);
    });
    const c = observar(ctaFinalId, setFinalVisible);
    const aLaVista = new Set<Element>();
    const d = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) aLaVista.add(e.target);
        else aLaVista.delete(e.target);
      }
      setCtaPropioVisible(aLaVista.size > 0);
    });
    document.querySelectorAll("[data-cta]").forEach((el) => d.observe(el));
    return () => {
      a?.disconnect();
      b?.disconnect();
      c?.disconnect();
      d.disconnect();
    };
  }, [heroId, ofertaId, ctaFinalId]);

  const visible = !heroVisible && !ofertaVisible && !finalVisible && !ctaPropioVisible;
  const destino = ofertaVista ? href : `#${ofertaId}`;
  const { pendiente, alTocar } = useEnvio(destino);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: reduce ? 0 : 88, opacity: reduce ? 0 : 1 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reduce ? 0 : 88, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[color-mix(in_oklab,var(--text-tertiary)_25%,transparent)] bg-[var(--surface)] px-4 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden"
        >
          <motion.a
            whileTap={{ scale: 0.97 }}
            href={destino}
            onClick={alTocar}
            aria-busy={pendiente}
            className="flex h-12 w-full items-center justify-center rounded-[var(--radius-button)] [background:var(--cta-bg)] text-[16px] font-semibold text-[var(--on-accent)] shadow-[var(--relieve-cta)] [touch-action:manipulation] active:translate-y-0.5"
          >
            {pendiente && <Esperando />}
            {ofertaVista ? labelComercial : labelPre}
          </motion.a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
