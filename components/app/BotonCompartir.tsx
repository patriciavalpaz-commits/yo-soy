"use client";

// "Compartir versículo": botón secundario y discreto que comparte una imagen con el versículo y la marca Yo Soy.
import { useState } from "react";
import { Share2 } from "lucide-react";
import { compartirVersiculo } from "@/lib/compartir";

export function BotonCompartir({ cita, texto }: { cita: string; texto: string }) {
  const [estado, setEstado] = useState<"" | "preparando" | "copiado" | "fallo">("");
  const tocar = async () => {
    if (estado === "preparando") return;
    setEstado("preparando");
    const r = await compartirVersiculo(cita, texto);
    setEstado(r === "copiado" ? "copiado" : r === "fallo" ? "fallo" : "");
  };
  return (
    <div className="mt-3 flex flex-col items-center">
      <button
        type="button"
        onClick={tocar}
        aria-busy={estado === "preparando"}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--text-primary)_25%,transparent)] px-4 text-sm font-semibold text-[var(--text-primary)] active:scale-[0.97]"
      >
        <Share2 size={16} aria-hidden="true" />
        {estado === "preparando" ? "Preparando…" : "Compartir versículo"}
      </button>
      <p role="status" aria-live="polite" className="mt-1 text-xs text-[var(--text-secondary)]">
        {estado === "copiado" ? "Versículo copiado: pégalo donde quieras." : estado === "fallo" ? "No pudimos compartirlo. Inténtalo otra vez." : ""}
      </p>
    </div>
  );
}
