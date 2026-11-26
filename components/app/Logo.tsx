// Marca mínima de Yo Soy: cruz sobre un amanecer tostado (hasta tener el logo definitivo — 20).
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex items-center justify-center rounded-[9px] shadow-[var(--shadow-1)]"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(160deg, var(--accent-soft), var(--accent))",
      }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="var(--surface)" strokeWidth="2.8" strokeLinecap="round">
        <path d="M12 3v18M6 9h12" />
      </svg>
    </span>
  );
}
