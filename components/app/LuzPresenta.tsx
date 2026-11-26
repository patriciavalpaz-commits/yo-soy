// Luz, la guía de Yo Soy (FICHA-ARTE: mascota "amiga de fe"), presentándose con un globo de diálogo.
// Se reutiliza en la página de ventas y en el recorrido de bienvenida.

import Image from "next/image";

export function LuzPresenta({ mensaje }: { mensaje: string }) {
  return (
    <div
      className="relative flex items-end gap-3 overflow-hidden rounded-[var(--radius-card)] pt-4 pr-4 shadow-[var(--shadow-2)]"
      style={{
        border: "1px solid transparent",
        background:
          "linear-gradient(160deg, var(--surface), color-mix(in oklab, var(--accent-2) 14%, var(--surface))) padding-box, linear-gradient(135deg, color-mix(in oklab, var(--accent) 40%, transparent), transparent 60%) border-box",
      }}
    >
      <div className="relative h-44 w-32 shrink-0 self-end">
        <Image
          src="/imagenes/luz.png"
          alt="Luz, tu guía en Yo Soy: una mujer sonriente con suéter crema y una Biblia"
          fill
          sizes="128px"
          className="object-cover object-top"
          style={{ filter: "sepia(0.12) saturate(1.05)" }}
        />
        {/* Grado cálido común (FICHA-ARTE: tratamiento único de imágenes) — viñeta dorada suave */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 90% at 50% 25%, transparent 55%, color-mix(in oklab, var(--accent-2) 30%, transparent))" }}
        />
      </div>
      <div className="mb-4 flex-1">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Hola, soy Luz</p>
        <p className="relative mt-2 rounded-2xl rounded-bl-sm bg-[var(--bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-[var(--shadow-1)]">
          {mensaje}
        </p>
      </div>
    </div>
  );
}
