'use client';

// KIT DE LANDING — §6 OFERTA (blueprint: 55 §6 · mecánica: 02C · estructura: 19 §6)
// Reglas embebidas: el ANUAL va PRIMERO en el DOM (recomendado, mobile arriba) ·
// badge de trial en AMBAS cards SOLO si trialDias existe (02C decide N; sin
// esquema de trial NO se pinta — prohibido inventarlo) · total anual SIEMPRE
// visible ("Se cobra $X/año") · ahorro en MESES, no en % · hairline degradada en
// la card recomendada (el uso canónico de la técnica) · checkmarks custom.
// El destino de los CTAs sigue al MODELO de 02C (checkout vs /onboarding).

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { Gift, Minus, Star } from 'lucide-react';
import { CheckCustom, CtaButton, AvisoEnvio, Esperando, Hairline, Kicker, SectionShell, useEnvio, useReveal, VIEWPORT_ONCE } from './ui';
import { MarkedCopy, warnCopy, warnRango } from './MarkedCopy';
import { CifraAnimada } from './CifraAnimada';

export interface PlanOferta {
  nombre: string;
  /** Solo la cifra $/mes ("$4.99") — display 36px tabular-nums. */
  precioMes: string;
  sufijo?: string;
  /** Descomposición por día ("menos de $0.17 al día") — 13px bajo el precio. */
  descomposicionDia?: string;
  ctaLabel: string;
  ctaHref: string;
  /** 4-6 features en lenguaje de RESULTADO, máx 12 palabras c/u. */
  features: string[];
}

export interface OfertaProps {
  kicker?: string;
  /** Copy MARCADO del título (máx 8 palabras). */
  tituloMarked: string;
  /** N días de trial según 02C/ESTADO.md. undefined = esquema SIN trial → sin badge. */
  trialDias?: number;
  /** Extensión Yo Soy (ver ESTADO.md): la prueba existe SOLO en el plan anual → sin badge en el mensual. */
  trialSoloAnual?: boolean;
  /** Extensión Yo Soy: qué queda gratis para siempre (se muestra bajo los planes, con check). */
  notaGratis?: ReactNode;
  /** El plan ANUAL — recomendado, primero en el DOM. */
  anual: PlanOferta & {
    /** "Se cobra $X/año" — OBLIGATORIO: el total nunca se esconde (52 §2). */
    totalAnual: string;
    /** Ahorro en meses ("2 meses gratis") — el elemento más ruidoso tras el CTA. */
    ahorro: string;
    badge?: string;
  };
  mensual: PlanOferta;
  /** Stack de valor Hormozi opcional — total TACHADO del stack, jamás precio falso. */
  stack?: {
    lineas: { resultado: string; valor: string }[];
    totalTachado: string;
    nota?: string;
  };
  /** Extensión Yo Soy: PDF de regalo incluidos en el plan (se muestran con su portada real, sin valor inventado). */
  regalos?: { titulo: string; paginas: number; portada: string }[];
  /** Extensión Yo Soy: regalo exclusivo del plan anual (la Agenda 2027), destacado arriba de los planes. */
  regaloAnual?: { titulo: string; portada: string; detalle: string };
  /** Extensión Yo Soy: aclara la moneda bajo las tarjetas (LATAM lee "$" como su moneda local). */
  notaPrecio?: string;
  /** default 'oferta' — lo observa StickyCtaMobile. */
  id?: string;
}

function Regalos({ items }: { items: NonNullable<OfertaProps['regalos']> }) {
  return (
    <div className="relieve-crema mx-auto mt-8 max-w-[620px] rounded-[var(--radius-card)] p-5 md:p-6">
      <p className="flex items-center justify-center gap-2 text-center text-[15px] font-semibold text-[var(--text-primary)]">
        <span className="flex size-8 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]">
          <Gift size={16} color="var(--accent)" aria-hidden="true" />
        </span>
        Con cualquier plan: tu cuaderno y {items.length - 1} PDF de regalo
      </p>
      <p className="mt-1 text-center text-[13px] text-[var(--text-secondary)]">Se abren con tu primer pago.</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4">
        {items.map((r) => (
          <li key={r.titulo} className="flex items-center gap-3 text-left md:flex-col md:items-center md:gap-0 md:text-center">
            <Image
              src={r.portada}
              alt={`Portada de ${r.titulo}`}
              width={132}
              height={171}
              className="aspect-[817/1057] w-12 shrink-0 rounded-md object-cover shadow-[0_6px_14px_-4px_rgba(60,35,15,.45)] md:w-full"
            />
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight text-[var(--text-primary)] md:mt-2 md:text-[12px]">{r.titulo}</span>
              <span className="mt-0.5 block text-[12px] text-[var(--text-secondary)] md:text-[11px]">{r.paginas} págs.</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Regalo exclusivo del anual, pegado a su tarjeta (encima del botón) para que la diferencia se vea al comparar. */
function RegaloAnual({ regalo }: { regalo: NonNullable<OfertaProps['regaloAnual']> }) {
  return (
    <div className="mt-5 flex items-center gap-4 rounded-[calc(var(--radius-card)-8px)] bg-[color-mix(in_oklab,var(--surface)_82%,transparent)] p-3 pr-4 shadow-[0_6px_18px_-8px_rgba(60,35,15,.45)]">
      <Image
        src={regalo.portada}
        alt={`Portada de ${regalo.titulo}`}
        width={132}
        height={171}
        className="w-[64px] shrink-0 -rotate-3 rounded-md object-cover shadow-[0_8px_18px_-6px_rgba(60,35,15,.55)]"
      />
      <div className="min-w-0">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
          <Gift size={12} strokeWidth={2.5} aria-hidden="true" />
          Solo con el anual
        </p>
        <p className="mt-1 text-balance text-[19px] font-semibold leading-[1.2] text-[var(--text-primary)] [font-family:var(--font-display)]">
          Llévate tu Agenda 2027 de regalo
        </p>
        <p className="mt-1 text-[13px] leading-snug text-[var(--text-primary)]">{regalo.detalle}</p>
      </div>
    </div>
  );
}

function TrialBadge({ dias }: { dias: number }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--noche-2)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--oro-luz)]">
      <Star size={12} strokeWidth={2.5} aria-hidden="true" />
      {dias} días gratis
    </span>
  );
}

function Precio({ plan }: { plan: PlanOferta }) {
  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-[36px] font-semibold leading-none tabular-nums text-[var(--text-primary)] [font-family:var(--font-display)]">
          <CifraAnimada valor={plan.precioMes} />
        </span>
        <span className="text-[14px] text-[var(--text-secondary)]">{plan.sufijo ?? '/mes'}</span>
      </p>
      {plan.descomposicionDia && (
        <p className="mt-1 text-[13px] text-[var(--text-secondary)]">{plan.descomposicionDia}</p>
      )}
    </div>
  );
}

/** Lo que el plan NO incluye: raya neutra en el mismo círculo, para no leerse como beneficio (crítica 2026-12-12). */
function MarcaNeutra() {
  return (
    <span aria-hidden="true" className="mt-0.5 inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--text-secondary)_12%,transparent)]">
      <Minus size={13} strokeWidth={2.5} color="var(--text-secondary)" aria-hidden="true" />
    </span>
  );
}

function Features({ items, origen }: { items: string[]; origen: string }) {
  warnRango(`${origen} → features`, items.length, 4, 6);
  items.forEach((f, i) => warnCopy(`${origen} → feature ${i + 1}`, f, 12));
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {items.map((f, i) => (
        <li key={i} className="flex items-start gap-3 text-[15px] leading-snug text-[var(--text-primary)]">
          {/^Sin /.test(f) ? <MarcaNeutra /> : <CheckCustom />}
          <span className={/^Sin /.test(f) ? 'text-[var(--text-secondary)]' : undefined}>{f}</span>
        </li>
      ))}
    </ul>
  );
}

export function Oferta({
  kicker = 'LA OFERTA',
  tituloMarked,
  trialDias,
  trialSoloAnual = false,
  notaGratis,
  anual,
  mensual,
  stack,
  regalos,
  regaloAnual,
  notaPrecio,
  id = 'oferta',
}: OfertaProps) {
  warnCopy('Oferta → título', tituloMarked, 8);
  const { contenedor, item } = useReveal();

  return (
    <SectionShell id={id} elevacion="base" ariaLabel="Planes y precios">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
        <motion.div variants={item} className="mx-auto max-w-[620px] text-center">
          <Kicker>{kicker}</Kicker>
          <h2 className="text-balance text-[30px] font-semibold leading-[1.15] text-[var(--text-primary)] [font-family:var(--font-display)] md:text-[40px]">
            <MarkedCopy text={tituloMarked} />
          </h2>
        </motion.div>

        {/* Stack de valor Hormozi — ARRIBA de los planes; el tachado es del TOTAL
            del stack (nunca un precio mensual falso inflado — 50 C5) */}
        {stack && (
          <motion.div
            variants={item}
            className="mx-auto mt-8 max-w-[560px] rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--text-tertiary)_25%,transparent)] bg-[var(--surface)] p-6"
          >
            <ul className="flex flex-col gap-3">
              {stack.lineas.map((l, i) => (
                <li key={i} className="flex items-start justify-between gap-4 text-[15px]">
                  <span className="flex items-start gap-3 text-[var(--text-primary)]">
                    <CheckCustom />
                    <span>{l.resultado}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[var(--text-secondary)]">{l.valor}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[color-mix(in_oklab,var(--text-tertiary)_25%,transparent)] pt-4 text-right">
              <p className="text-[14px] text-[var(--text-secondary)]">
                Valor total: <span className="tabular-nums line-through">{stack.totalTachado}</span>
              </p>
              {stack.nota && (
                <p className="mt-1 text-[16px] font-semibold text-[var(--text-primary)]">{stack.nota}</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Cards: ANUAL PRIMERO en el DOM — en mobile apilado arriba, nunca scroll horizontal */}
        <div className="mx-auto mt-10 grid max-w-[880px] grid-cols-1 items-start gap-6 md:grid-cols-2">
          {/* ── ANUAL (recomendado): hairline 2px + fondo acento sutil + sombra tintada ── */}
          <motion.div variants={item} className="relative md:-translate-y-2">
            {anual.badge && (
              <span className="absolute -top-[10px] left-1/2 z-10 -translate-x-1/2 rounded-full border border-[color-mix(in_oklab,var(--oro-luz)_35%,transparent)] bg-[var(--noche-2)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--oro-luz)]">
                {anual.badge}
              </span>
            )}
            <Hairline emphasis surface="surface" className="shadow-[0_12px_36px_color-mix(in_oklab,var(--accent)_16%,transparent)]">
              <div className="bloque-oro rounded-[calc(var(--radius-card)-2px)] p-6 [--accent:var(--noche-2)] [--text-secondary:var(--text-primary)] md:p-7">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">{anual.nombre}</h3>
                  {trialDias !== undefined && <TrialBadge dias={trialDias} />}
                </div>
                <div className="mt-4">
                  <Precio plan={anual} />
                  {/* El total anual SIEMPRE visible — regla de oro de 02C */}
                  <p className="mt-1 text-[12px] text-[var(--text-secondary)]">{anual.totalAnual}</p>
                  <p className="mt-2 text-[15px] font-semibold text-[var(--accent)]">{anual.ahorro}</p>
                </div>
                <Features items={anual.features} origen="Oferta → anual" />
                {regaloAnual && <RegaloAnual regalo={regaloAnual} />}
                {/* Dentro del oro el botón va en chocolate con relieve: contrasta con su tarjeta (≥3:1) y sigue siendo la acción. */}
                <div className="mt-6 [--cta-bg:linear-gradient(180deg,var(--choc-alto),var(--noche-2))] [--on-cta:var(--on-noche)]">
                  <CtaButton href={anual.ctaHref} fullMobile>
                    {anual.ctaLabel}
                  </CtaButton>
                  <p className="mt-3 text-center text-[13px] font-semibold text-[var(--text-primary)]">Garantía de Paz: 7 días después de tu primer pago, te devolvemos todo</p>
                </div>
              </div>
            </Hairline>
          </motion.div>

          {/* ── MENSUAL: card base, CTA outline — menos peso visual ── */}
          <motion.div
            variants={item}
            className="relieve-crema rounded-[var(--radius-card)] p-6 md:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">{mensual.nombre}</h3>
              {trialDias !== undefined && !trialSoloAnual && <TrialBadge dias={trialDias} />}
            </div>
            <div className="mt-4">
              <Precio plan={mensual} />
            </div>
            <Features items={mensual.features} origen="Oferta → mensual" />
            <BotonMensual href={mensual.ctaHref} label={mensual.ctaLabel} />
          </motion.div>
        </div>
        {regalos && regalos.length > 0 && (
          <motion.div variants={item}>
            <Regalos items={regalos} />
          </motion.div>
        )}

        {notaPrecio && (
          <motion.p variants={item} className="mx-auto mt-5 max-w-[880px] text-center text-[13px] text-[var(--text-secondary)]">
            {notaPrecio}
          </motion.p>
        )}

        {notaGratis && (
          <motion.p variants={item} className="mx-auto mt-6 flex max-w-[880px] items-start gap-2 text-pretty text-[15px] text-[var(--text-secondary)] md:items-center md:justify-center">
            <CheckCustom />
            <span>{notaGratis}</span>
          </motion.p>
        )}
      </motion.div>
    </SectionShell>
  );
}

/** Botón secundario del mensual con estado de espera al navegar (extensión Yo Soy). */
function BotonMensual({ href, label }: { href: string; label: string }) {
  const { pendiente, fallo, alTocar } = useEnvio(href);
  return (
    <>
    <motion.a
      whileTap={{ scale: 0.97 }}
      href={href}
      onClick={alTocar}
      aria-busy={pendiente}
      className="relieve-crema mt-6 flex h-12 w-full items-center justify-center rounded-[var(--radius-button)] text-[16px] font-semibold text-[var(--accent)] [touch-action:manipulation]"
    >
      {pendiente && <Esperando />}
      {label}
    </motion.a>
    <AvisoEnvio visible={fallo} />
    </>
  );
}
