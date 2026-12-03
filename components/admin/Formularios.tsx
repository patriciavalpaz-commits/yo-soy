"use client";

// Formularios del panel. Cada uno llama a una acción del servidor que re-verifica a la administradora.
// Estados: enviando (botón bloqueado contra doble toque), éxito y error en lenguaje simple (role=status/alert).
import { useActionState, useState } from "react";
import { CheckCircle2, LoaderCircle, Trash2, TriangleAlert } from "lucide-react";
import type { Resultado } from "@/lib/admin/acciones";

type Accion = (previo: Resultado | null, datos: FormData) => Promise<Resultado>;

const campo =
  "mt-1 h-12 w-full rounded-[var(--radius-button)] border border-[color-mix(in_oklab,var(--text-primary)_14%,transparent)] bg-[var(--bg)] px-4 text-base outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_30%,transparent)]";
const etiqueta = "block text-sm font-semibold";

export function Mensaje({ r }: { r: Resultado | null }) {
  if (!r) return null;
  return r.ok ? (
    <p role="status" className="mt-3 flex items-start gap-2 text-sm text-[var(--success)]">
      <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {r.mensaje}
    </p>
  ) : (
    <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-[var(--error)]">
      <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {r.mensaje}
    </p>
  );
}

export function Boton({ enviando, children, secundario = false }: { enviando: boolean; children: React.ReactNode; secundario?: boolean }) {
  return (
    <button
      type="submit"
      disabled={enviando}
      aria-busy={enviando}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] px-5 text-sm font-semibold transition-transform active:scale-[0.97] disabled:opacity-60 ${
        secundario ? "bg-[var(--surface-2)] text-[var(--text-primary)]" : "text-[var(--on-accent)] [background:var(--cta-cobre)]"
      }`}
    >
      {enviando && <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function FormCostos({ accion, impuestos, hotmartPct, hotmartFija }: { accion: Accion; impuestos: number; hotmartPct: number; hotmartFija: number }) {
  const [r, enviar, enviando] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-col gap-4">
      <label className={etiqueta}>
        Impuestos y retenciones (% de lo cobrado)
        <input name="impuestos_pct" inputMode="decimal" defaultValue={impuestos} className={campo} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Tarifa Hotmart (%)
          <input name="hotmart_pct" inputMode="decimal" defaultValue={hotmartPct} className={campo} />
        </label>
        <label className={etiqueta}>
          + monto fijo (US$)
          <input name="hotmart_fija" inputMode="decimal" defaultValue={hotmartFija} className={campo} />
        </label>
      </div>
      <p className="text-xs text-[var(--text-secondary)]">Tu tarifa exacta está en Hotmart, en el detalle de cada venta. Si tienes dudas sobre impuestos, pregúntale a tu contador.</p>
      <div>
        <Boton enviando={enviando}>Guardar</Boton>
      </div>
      <Mensaje r={r} />
    </form>
  );
}

export function FormCostoFijo({ accion }: { accion: Accion }) {
  const [r, enviar, enviando] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-col gap-3">
      <p className="text-sm font-semibold">Agregar un gasto fijo</p>
      <label className={etiqueta}>
        Qué es
        <input name="concepto" required maxLength={60} placeholder="Ej. Dominio yosoycondios.com" className={campo} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Cuánto (US$)
          <input name="monto" required inputMode="decimal" placeholder="12.03" className={campo} />
        </label>
        <label className={etiqueta}>
          Cada cuánto
          <select name="periodicidad" defaultValue="mensual" className={campo}>
            <option value="mensual">Al mes</option>
            <option value="anual">Al año</option>
          </select>
        </label>
      </div>
      <input type="hidden" name="moneda" value="USD" />
      <div>
        <Boton enviando={enviando} secundario>
          Agregar gasto
        </Boton>
      </div>
      <Mensaje r={r} />
    </form>
  );
}

export function BorrarFila({ accion, id, etiqueta: texto }: { accion: Accion; id: number; etiqueta: string }) {
  const [r, enviar, enviando] = useActionState(accion, null);
  const [confirmar, setConfirmar] = useState(false);
  if (!confirmar)
    return (
      <button type="button" onClick={() => setConfirmar(true)} aria-label={texto} className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-2)]">
        <Trash2 size={18} aria-hidden="true" />
      </button>
    );
  return (
    <form action={enviar} className="flex shrink-0 items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <button type="button" onClick={() => setConfirmar(false)} className="min-h-11 px-2 text-sm font-semibold text-[var(--text-secondary)]">
        No
      </button>
      <button type="submit" disabled={enviando} className="min-h-11 rounded-[var(--radius-button)] bg-[color-mix(in_oklab,var(--error)_12%,transparent)] px-3 text-sm font-semibold text-[var(--error)]">
        {enviando ? "Quitando…" : "Sí, quitar"}
      </button>
      {r && !r.ok && <span className="sr-only" role="alert">{r.mensaje}</span>}
    </form>
  );
}

const CANALES = [
  ["meta_ads", "Anuncios en Facebook/Instagram"],
  ["tiktok_ads", "Anuncios en TikTok"],
  ["google_ads", "Anuncios en Google"],
  ["afiliados", "Afiliadas (bonos o pagos extra)"],
  ["organico", "Contenido (creadoras, videos)"],
  ["email", "Correos"],
  ["otro", "Otro"],
] as const;

export function FormGasto({ accion, hoy }: { accion: Accion; hoy: string }) {
  const [r, enviar, enviando] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-col gap-3">
      <label className={etiqueta}>
        Canal
        <select name="canal" defaultValue="meta_ads" className={campo}>
          {CANALES.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className={etiqueta}>
        Cuánto gastaste (US$)
        <input name="monto" required inputMode="decimal" placeholder="50" className={campo} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Desde
          <input type="date" name="desde" required defaultValue={hoy} className={campo} />
        </label>
        <label className={etiqueta}>
          Hasta
          <input type="date" name="hasta" required defaultValue={hoy} className={campo} />
        </label>
      </div>
      <label className={etiqueta}>
        Nota (opcional)
        <input name="nota" maxLength={200} placeholder="Ej. Campaña de diciembre" className={campo} />
      </label>
      <div>
        <Boton enviando={enviando}>Anotar gasto</Boton>
      </div>
      <Mensaje r={r} />
    </form>
  );
}

export function FormAgregarClienta({ accion }: { accion: Accion }) {
  const [r, enviar, enviando] = useActionState(accion, null);
  const [tipo, setTipo] = useState<"gratis" | "cortesia">("gratis");
  return (
    <form action={enviar} className="flex flex-col gap-3" key={r?.ok ? r.mensaje : "form"}>
      <label className={etiqueta}>
        Correo
        <input name="correo" type="email" required autoComplete="off" placeholder="maria@gmail.com" className={campo} />
      </label>
      <label className={etiqueta}>
        Nombre
        <input name="nombre" required maxLength={60} placeholder="María" className={campo} />
      </label>
      <fieldset>
        <legend className={etiqueta}>Qué acceso le das</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["gratis", "Cuenta gratis", "Biblia y versículo del día"],
              ["cortesia", "Acceso completo de regalo", "Todo incluido, no cuenta como venta"],
            ] as const
          ).map(([v, t, sub]) => (
            <label
              key={v}
              className={`flex min-h-14 cursor-pointer flex-col justify-center rounded-[var(--radius-button)] border px-4 py-2 text-sm ${
                tipo === v ? "border-[var(--accent)] bg-[var(--chip-bg)]" : "border-[color-mix(in_oklab,var(--text-primary)_14%,transparent)] bg-[var(--bg)]"
              }`}
            >
              <input type="radio" name="tipo" value={v} checked={tipo === v} onChange={() => setTipo(v)} className="sr-only" />
              <span className="font-semibold">{t}</span>
              <span className="text-xs text-[var(--text-secondary)]">{sub}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {tipo === "cortesia" && (
        <label className={etiqueta}>
          Por cuántos días
          <input name="dias" type="number" min={1} max={400} defaultValue={30} className={campo} />
        </label>
      )}
      <p className="text-xs text-[var(--text-secondary)]">Le llega al instante su correo para entrar (enlace y código), desde hola@yosoycondios.com.</p>
      <div>
        <Boton enviando={enviando}>Agregar clienta</Boton>
      </div>
      <Mensaje r={r} />
    </form>
  );
}

export function AccionesClienta({
  userId,
  esCortesia,
  puedeRegalar,
  reenviar,
  dar,
  quitar,
}: {
  userId: string;
  esCortesia: boolean;
  puedeRegalar: boolean;
  reenviar: Accion;
  dar: Accion;
  quitar: Accion;
}) {
  const [rR, enviarR, enviandoR] = useActionState(reenviar, null);
  const [rD, enviarD, enviandoD] = useActionState(dar, null);
  const [rQ, enviarQ, enviandoQ] = useActionState(quitar, null);
  return (
    <div className="flex flex-col gap-6">
      <form action={enviarR}>
        <input type="hidden" name="user_id" value={userId} />
        <p className="text-sm font-semibold">¿No le llegó el acceso?</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Le enviamos un correo nuevo con su enlace y su código.</p>
        <div className="mt-3">
          <Boton enviando={enviandoR}>Reenviar acceso</Boton>
        </div>
        <Mensaje r={rR} />
      </form>

      {puedeRegalar && (
        <form action={enviarD} className="border-t border-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] pt-6">
          <input type="hidden" name="user_id" value={userId} />
          <p className="text-sm font-semibold">{esCortesia ? "Extender su regalo" : "Regalarle acceso completo"}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">No se le cobra nada y no cuenta como venta.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className={etiqueta}>
              Días
              <input name="dias" type="number" min={1} max={400} defaultValue={30} className={campo} />
            </label>
            <label className={etiqueta}>
              Nota (opcional)
              <input name="nota" maxLength={200} placeholder="Ej. sorteo" className={campo} />
            </label>
          </div>
          <div className="mt-3">
            <Boton enviando={enviandoD} secundario>
              {esCortesia ? "Extender regalo" : "Dar regalo"}
            </Boton>
          </div>
          <Mensaje r={rD} />
        </form>
      )}

      {esCortesia && (
        <form action={enviarQ} className="border-t border-[color-mix(in_oklab,var(--text-primary)_8%,transparent)] pt-6">
          <input type="hidden" name="user_id" value={userId} />
          <p className="text-sm font-semibold">Terminar su regalo</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Conserva su cuenta gratis, su racha y sus pausas.</p>
          <div className="mt-3">
            <Boton enviando={enviandoQ} secundario>
              Quitar regalo
            </Boton>
          </div>
          <Mensaje r={rQ} />
        </form>
      )}
    </div>
  );
}
