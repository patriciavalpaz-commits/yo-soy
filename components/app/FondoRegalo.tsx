"use client";

// FONDO DE REGALO: quien no tiene plan puede descargar UN fondo de pantalla (con yosoycondios.com en pequeño) para
// sentir el valor antes de pagar. El servidor decide si ya lo usó (/api/fondos/prueba): uno por cuenta.

import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Download, Gift } from "lucide-react";
import { BloqueoPlan } from "@/components/app/BloqueoPlan";
import { PasosFondo } from "@/components/app/PasosFondo";

export type EstadoPrueba = "cargando" | "disponible" | "usado" | "error";

/** Pregunta al servidor si la cuenta aún tiene su fondo de regalo. Solo corre cuando no hay plan. */
export function useFondoPrueba(activo: boolean): { prueba: EstadoPrueba; reintentar: () => void } {
  const [prueba, setPrueba] = useState<EstadoPrueba>("cargando");
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (!activo) return;
    let vivo = true;
    fetch("/api/fondos/prueba", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(`estado ${r.status}`);
        const { estado } = (await r.json()) as { estado?: string };
        if (vivo) setPrueba(estado === "disponible" ? "disponible" : "usado");
      })
      .catch((e: unknown) => {
        console.warn("[fondo-regalo] no se pudo revisar", e);
        if (vivo) setPrueba("error");
      });
    return () => {
      vivo = false;
    };
  }, [activo, intento]);
  const reintentar = useCallback(() => {
    setPrueba("cargando");
    setIntento((n) => n + 1);
  }, []);
  return { prueba, reintentar };
}

type Paso = "listo" | "creando" | "hecho" | "por-guardar" | "error" | "ya-usado";

export function FondoRegalo({
  prueba,
  versiculoId,
  cita,
  crearImagen,
  guardarImagen,
  reintentar,
  onListo,
}: {
  prueba: EstadoPrueba;
  versiculoId: string;
  cita: string;
  crearImagen: (marca: boolean) => Promise<Blob>;
  guardarImagen: (blob: Blob) => Promise<"guardado" | "cancelado">;
  reintentar: () => void;
  /** Avisa a la pantalla para celebrar en el celular de la vista previa. */
  onListo?: () => void;
}) {
  const [paso, setPaso] = useState<Paso>("listo");
  // Si cerró el menú de guardar después de reclamar, la imagen ya es suya: se ofrece guardarla otra vez.
  const [imagen, setImagen] = useState<Blob | null>(null);

  const guardar = async (blob: Blob) => {
    const r = await guardarImagen(blob);
    setPaso(r === "guardado" ? "hecho" : "por-guardar");
    if (r === "guardado") onListo?.();
  };

  const descargar = async () => {
    if (paso === "creando") return; // doble toque
    setPaso("creando");
    let reclamado = false;
    try {
      // Primero se dibuja (en el celular); solo si salió bien se gasta el regalo.
      const blob = await crearImagen(true);
      const r = await fetch("/api/fondos/prueba", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versiculo: versiculoId }),
      });
      if (r.status === 409) {
        setPaso("ya-usado");
        return;
      }
      if (!r.ok) throw new Error(`estado ${r.status}`);
      reclamado = true;
      setImagen(blob);
      await guardar(blob);
    } catch (e) {
      console.warn("[fondo-regalo] no se pudo descargar", e);
      // Si el pedido pudo llegar al servidor, se pregunta de nuevo antes de prometer que el regalo sigue guardado.
      if (reclamado) {
        setPaso("por-guardar"); // el regalo ya es suyo: solo falta guardarlo
        return;
      }
      reintentar();
      setPaso("error");
    }
  };

  if (prueba === "cargando") {
    return <div className="h-44 w-full animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" aria-label="Revisando tu fondo de regalo" />;
  }
  if (prueba === "error") {
    return (
      <div role="alert" className="rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <p className="font-semibold">No pudimos revisar tu fondo de regalo</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Revisa tu conexión a internet e inténtalo otra vez.</p>
        <button type="button" onClick={reintentar} className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold active:scale-[0.97]">
          Volver a intentar
        </button>
      </div>
    );
  }
  if (paso === "por-guardar" && imagen) {
    return (
      <div className="rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-2)]">
        <p className="text-base font-semibold">Tu fondo de regalo está listo</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Se cerró antes de guardarlo. Tócalo otra vez y elige «Guardar imagen».</p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => void guardar(imagen)}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)]"
        >
          <Download size={20} aria-hidden="true" /> Guardar mi fondo
        </motion.button>
      </div>
    );
  }
  if (paso === "hecho") {
    return (
      <div className="flex flex-col gap-3">
        <motion.p
          role="status"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 170, damping: 24 }}
          className="rounded-[var(--radius-card)] bg-[color-mix(in_oklab,var(--success)_12%,var(--surface))] p-4 text-sm"
        >
          <strong className="block text-base font-semibold">Tu fondo de regalo ya se descargó</strong>
          Ahora ponlo de fondo: son 3 toques.
        </motion.p>
        <PasosFondo imagen={imagen} />
        <BloqueoPlan titulo="¿Te gustó? Uno nuevo cada mañana">
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Con el plan, tu versículo cambia cada día, sin marca, y recibes tu oración diaria.</p>
        </BloqueoPlan>
      </div>
    );
  }
  if (prueba === "usado" || paso === "ya-usado") {
    return (
      <BloqueoPlan titulo="Ya usaste tu fondo de regalo">
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Con el plan, haces un fondo nuevo con {cita} y uno distinto cada mañana, sin marca.</p>
      </BloqueoPlan>
    );
  }

  return (
    <div
      className="rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-2)]"
      style={{
        border: "1.5px solid transparent",
        background:
          "linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 10%, var(--surface)), var(--surface)) padding-box, linear-gradient(160deg, var(--accent-soft), color-mix(in oklab, var(--accent-soft) 15%, transparent) 70%) border-box",
      }}
    >
      <p className="flex items-center gap-2 text-base font-semibold">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]">
          <Gift size={20} color="var(--accent)" aria-hidden="true" />
        </span>
        Tu primer fondo es de regalo
      </p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Descárgalo con <strong className="font-semibold text-[var(--text-primary)]">{cita}</strong> y la foto que ves abajo (puedes cambiarla). Lleva yosoycondios.com en pequeño.
      </p>
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={descargar}
        disabled={paso === "creando"}
        aria-busy={paso === "creando"}
        className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] text-base font-semibold text-[var(--on-cta)] shadow-[var(--relieve-cta)] [background:var(--cta-bg)] disabled:opacity-70"
      >
        <Download size={20} aria-hidden="true" />
        {paso === "creando" ? "Dibujando tu fondo…" : "Descargar mi fondo de regalo"}
      </motion.button>
      <p role="status" className="mt-2 min-h-5 text-center text-xs text-[var(--text-secondary)]">
        {paso === "error" ? <span className="text-[var(--error)]">No pudimos crearlo. Revisa tu conexión e inténtalo otra vez: tu regalo sigue guardado.</span> : "Uno por cuenta. Con el plan, uno nuevo cada día y sin marca."}
      </p>
    </div>
  );
}
