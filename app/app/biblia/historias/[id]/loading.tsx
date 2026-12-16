export default function Cargando() {
  return (
    <div aria-busy="true" aria-label="Cargando la historia">
      <div className="-mx-5 h-80 animate-pulse rounded-b-[var(--radius-noche)] bg-[var(--surface-2)]" />
      <div className="mt-8 h-6 w-2/3 animate-pulse rounded-full bg-[var(--surface-2)]" />
      <div className="mt-4 h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}
