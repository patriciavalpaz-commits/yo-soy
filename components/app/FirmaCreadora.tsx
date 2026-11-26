// Firma real de la creadora (señal humana de confianza para un avatar que desconfía — revisor de la landing, r5).
// Texto escrito por la dueña (2026-11-26). Colores por tokens de la FICHA-ARTE: surface ≈ #FBF8F3, text-primary
// ≈ #3D2E22, accent ≈ #9E6B3B (versión AA), text-secondary ≈ #5C4D40, línea con text-primary al 10% ≈ #E8DFD3.

export function FirmaCreadora() {
  return (
    <figure className="mx-auto mt-8 max-w-[540px] border-t border-[color-mix(in_oklab,var(--text-primary)_10%,transparent)] py-8 text-center">
      <span
        aria-hidden="true"
        className="mx-auto flex size-12 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--accent)_30%,transparent)] bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M12 3v18M7 8.5h10" />
        </svg>
      </span>
      <figcaption className="mt-4 text-[22px] font-medium italic leading-tight text-[var(--accent)] [font-family:var(--font-display)]">
        Con cariño, Patricia Valdez Paz
      </figcaption>
      <blockquote className="mx-auto mt-4 max-w-[46ch] text-balance text-[15px] leading-relaxed text-[var(--text-secondary)]">
        «Creé Yo Soy para darte un espacio tranquilo en medio del ruido, y que sin importar lo que atravieses hoy, recuerdes
        cuánto te ama Dios y que nunca caminas sola.»
      </blockquote>
    </figure>
  );
}
