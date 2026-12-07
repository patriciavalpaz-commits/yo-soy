// Mientras abre un tema: la forma de la pantalla (foto arriba y dos tarjetas), nunca un spinner.
export default function Cargando() {
  return (
    <div aria-busy="true" aria-label="Abriendo el tema">
      <div className="-mx-5 h-64 animate-pulse rounded-b-[var(--radius-noche)] bg-[var(--surface-2)]" />
      <div className="mt-5 h-4 w-3/4 animate-pulse rounded-full bg-[var(--surface-2)]" />
      <div className="mt-4 h-44 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      <div className="mt-3 h-44 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}
