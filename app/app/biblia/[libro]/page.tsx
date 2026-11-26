import { Suspense } from "react";
import { Capitulos } from "./Capitulos";

async function Contenido({ params }: { params: Promise<{ libro: string }> }) {
  const { libro } = await params;
  return <Capitulos libro={libro} />;
}

export default function Pagina({ params }: { params: Promise<{ libro: string }> }) {
  return (
    <Suspense fallback={<div className="mt-16 h-64 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" />}>
      <Contenido params={params} />
    </Suspense>
  );
}
