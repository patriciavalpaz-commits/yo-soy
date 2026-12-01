// Esqueleto con la FORMA REAL del inicio (título, selector de mes, héroe y 4 cifras 2×2): al cargar no salta nada.
export function EsqueletoPanel() {
  const pieza = "animate-pulse bg-[var(--surface-2)]";
  return (
    <div aria-busy="true" aria-label="Cargando tus números">
      <div className={`${pieza} h-9 w-4/5 rounded-lg`} />
      <div className={`${pieza} mt-3 h-4 w-full rounded-md`} />
      <div className={`${pieza} mt-2 h-4 w-3/5 rounded-md`} />
      <div className={`${pieza} mt-6 h-12 w-52 rounded-full`} />
      <div className={`${pieza} mt-4 h-64 rounded-[var(--radius-card)]`} />
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${pieza} h-36 rounded-[var(--radius-card)]`} />
        ))}
      </div>
    </div>
  );
}
