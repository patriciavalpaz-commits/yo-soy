"use client";

// "Mis regalos" en Yo: la Agenda 2027 (solo plan anual, en Carta o A4) y el cuaderno y los 3 PDF del plan completo. La descarga la autoriza el servidor
// (/api/regalos/[id]) con un enlace firmado de 2 minutos; sin plan se muestran como lo que trae el plan, con candado.

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronRight, Download, Gift, LoaderCircle, Lock, RotateCcw } from "lucide-react";
import { TODOS_LOS_REGALOS, planRecibe, regalosAbiertos, type IdRegalo, type Regalo, type Tamano } from "@/lib/regalos";
import { diaDelCobro, fechaLarga, leerSuscripcion, type Suscripcion } from "@/lib/suscripcion";
import { supabaseNavegador } from "@/lib/supabase/client";
import { useAcceso } from "@/lib/useAcceso";

type Descarga = { id: IdRegalo; tam?: Tamano; estado: "abriendo" | "error"; mensaje?: string } | null;
/** El plan de la cuenta, para saber si la agenda (solo anual) se puede descargar. El servidor lo vuelve a revisar. */
type Plan = { estado: "cargando" } | { estado: "listo"; s: Suscripcion | null } | { estado: "error" };

const MENSAJE: Record<number, string> = {
  401: "Entra con tu correo para descargarlo.",
  403: "Este regalo viene con el plan completo.",
};

function usePlan(completo: boolean): Plan {
  const [plan, setPlan] = useState<Plan>({ estado: "cargando" });
  useEffect(() => {
    if (!completo) return;
    let activo = true;
    const supabase = supabaseNavegador();
    if (!supabase) return;
    leerSuscripcion(supabase)
      .then((s) => activo && setPlan({ estado: "listo", s }))
      .catch(() => activo && setPlan({ estado: "error" }));
    return () => {
      activo = false;
    };
  }, [completo]);
  return plan;
}

export function MisRegalos() {
  const { acceso, reintentar } = useAcceso();
  const [descarga, setDescarga] = useState<Descarga>(null);
  const completo = acceso === "completo";
  const plan = usePlan(completo);
  // Si no se pudo leer el plan, se deja intentar: el servidor decide y explica.
  const puede = (g: Regalo) => completo && (plan.estado === "error" || (plan.estado === "listo" && planRecibe(g, plan.s) && regalosAbiertos(plan.s)));
  // En la prueba gratis los regalos se ven con candado hasta el primer pago (decisión de la dueña 2026-12-12).
  const enPrueba = completo && plan.estado === "listo" && plan.s !== null && !regalosAbiertos(plan.s);
  const cobro = enPrueba && plan.estado === "listo" && plan.s ? diaDelCobro(plan.s) : null;
  const cuando = cobro ? `el ${fechaLarga(cobro)}` : "al terminar tu prueba";

  const descargar = async (id: IdRegalo, tam?: Tamano) => {
    if (descarga?.estado === "abriendo") return; // evita el doble toque
    if (!navigator.onLine) {
      setDescarga({ id, tam, estado: "error", mensaje: "Sin internet. Conéctate y vuelve a tocar." });
      return;
    }
    setDescarga({ id, tam, estado: "abriendo" });
    try {
      const r = await fetch(`/api/regalos/${id}${tam ? `?tam=${tam}` : ""}`, { cache: "no-store" });
      if (!r.ok) {
        const motivo = r.status === 403 ? ((await r.json().catch(() => ({}))) as { error?: string }).error : undefined;
        const mensaje =
          motivo === "tras el primer pago" ? "Tus regalos se abren con tu primer pago." : r.status === 403 && id === "agenda-2027" ? "Tu agenda 2027 viene con el plan anual." : MENSAJE[r.status];
        setDescarga({ id, tam, estado: "error", mensaje: mensaje ?? "No pudimos abrirlo ahora. Vuelve a tocar en un momento." });
        return;
      }
      const { url } = (await r.json()) as { url: string };
      window.location.assign(url);
      setTimeout(() => setDescarga(null), 1500);
    } catch {
      setDescarga({ id, tam, estado: "error", mensaje: "No pudimos abrirlo ahora. Revisa tu conexión y vuelve a tocar." });
    }
  };

  if (acceso === "cargando") {
    return <div aria-busy="true" aria-label="Cargando tus regalos" className="mt-6 h-40 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />;
  }

  return (
    <section id="regalos" aria-labelledby="titulo-regalos" className="relieve-crema mt-6 scroll-mt-6 rounded-[var(--radius-card)] p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]">
          <Gift size={20} color="var(--accent)" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="titulo-regalos" className="text-base font-semibold">
            Mis regalos
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {enPrueba
              ? `Se abren con tu primer pago, ${cuando}. Mientras, tu pausa diaria ya es toda tuya.`
              : completo
                ? "Descárgalos en PDF para imprimir o llenar en tu celular." : "Tu agenda 2027 (con el anual), tu cuaderno y 3 regalos en PDF vienen con el plan completo."}
          </p>
        </div>
      </div>

      {acceso === "error" && (
        <button type="button" onClick={reintentar} className="mt-3 flex min-h-11 w-full items-center justify-between rounded-[var(--radius-button)] bg-[var(--bg)] px-4 text-sm font-semibold">
          No pudimos revisar tu plan. Toca para reintentar <RotateCcw size={16} aria-hidden="true" />
        </button>
      )}

      <ul className="mt-3 flex flex-col gap-2">
        {TODOS_LOS_REGALOS.map((g) => {
          const abriendo = descarga?.id === g.id && descarga.estado === "abriendo";
          const fallo = descarga?.id === g.id && descarga.estado === "error" ? descarga.mensaje : null;
          const disponible = puede(g);
          const cargandoPlan = completo && plan.estado === "cargando";
          const detalle = enPrueba && planRecibe(g, plan.estado === "listo" ? plan.s : null) ? "Se abre con tu primer pago" : g.soloAnual && !disponible && !cargandoPlan ? "Viene con el plan anual" : g.detalle;
          if (g.archivoA4 && disponible) return <AgendaConTamanos key={g.id} g={g} descarga={descarga} fallo={fallo} descargar={descargar} />;
          const contenido = (
            <>
              <Image src={g.portada} alt="" width={44} height={57} className="h-[57px] w-11 shrink-0 rounded-md object-cover shadow-[0_2px_6px_rgba(60,35,15,.25)]" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug">{g.titulo}</span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  {detalle} · {g.paginas} págs.
                </span>
              </span>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg)]">
                {disponible ? (
                  abriendo ? (
                    <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" color="var(--accent)" aria-hidden="true" />
                  ) : (
                    <Download size={18} color="var(--accent)" aria-hidden="true" />
                  )
                ) : cargandoPlan ? (
                  <LoaderCircle size={16} className="animate-spin text-[var(--text-secondary)] motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <Lock size={16} className="text-[var(--text-secondary)]" aria-hidden="true" />
                )}
              </span>
            </>
          );
          return (
            <li key={g.id}>
              {disponible ? (
                <button
                  type="button"
                  onClick={() => descargar(g.id)}
                  aria-busy={abriendo}
                  aria-label={`Descargar ${g.titulo} (PDF, ${g.paginas} páginas)`}
                  className="flex min-h-16 w-full items-center gap-3 rounded-[var(--radius-button)] bg-[var(--surface)] p-2 pr-3 text-left transition-transform active:scale-[0.98]"
                >
                  {contenido}
                </button>
              ) : (
                <div className="flex min-h-16 items-center gap-3 rounded-[var(--radius-button)] bg-[var(--surface)] p-2 pr-3 opacity-90">{contenido}</div>
              )}
              {fallo && (
                <p role="alert" className="mt-1 px-1 text-sm font-semibold text-[var(--error)]">
                  {fallo}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {acceso === "gratis" && (
        <Link href="/planes" className="mt-3 flex min-h-11 items-center justify-between rounded-[var(--radius-button)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--accent)]">
          Ver el plan completo <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

/** La agenda tiene dos tamaños: la clienta elige Carta (América) o A4. */
function AgendaConTamanos({
  g,
  descarga,
  fallo,
  descargar,
}: {
  g: Regalo;
  descarga: Descarga;
  fallo: string | null | undefined;
  descargar: (id: IdRegalo, tam?: Tamano) => void;
}) {
  const boton = (tam: Tamano, texto: string) => {
    const abriendo = descarga?.id === g.id && descarga.tam === tam && descarga.estado === "abriendo";
    return (
      <button
        type="button"
        onClick={() => descargar(g.id, tam)}
        aria-busy={abriendo}
        aria-label={`Descargar ${g.titulo} en tamaño ${texto} (PDF, ${g.paginas} páginas)`}
        className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--bg)] px-3 text-sm font-semibold text-[var(--accent)] transition-transform active:scale-[0.97]"
      >
        {abriendo ? (
          <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
        ) : (
          <Download size={16} aria-hidden="true" />
        )}
        {texto}
      </button>
    );
  };
  return (
    <li className="rounded-[var(--radius-button)] bg-[var(--surface)] p-2">
      <div className="flex items-center gap-3 pr-1">
        <Image src={g.portada} alt="" width={44} height={57} className="h-[57px] w-11 shrink-0 rounded-md object-cover shadow-[0_2px_6px_rgba(60,35,15,.25)]" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-snug">{g.titulo}</span>
          <span className="block text-xs text-[var(--text-secondary)]">
            {g.detalle} · {g.paginas} págs.
          </span>
        </span>
      </div>
      <div className="mt-2 flex gap-2">
        {boton("carta", "Carta")}
        {boton("a4", "A4")}
      </div>
      {fallo && (
        <p role="alert" className="mt-1 px-1 text-sm font-semibold text-[var(--error)]">
          {fallo}
        </p>
      )}
    </li>
  );
}
