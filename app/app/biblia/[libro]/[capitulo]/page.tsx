import { Suspense } from "react";
import { Lector } from "./Lector";

async function Contenido({ params }: { params: Promise<{ libro: string; capitulo: string }> }) {
  const { libro, capitulo } = await params;
  return <Lector libro={libro} capitulo={capitulo} />;
}

export default function Pagina({ params }: { params: Promise<{ libro: string; capitulo: string }> }) {
  return (
    <Suspense fallback={<div className="mt-16 h-96 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-2)]" aria-busy="true" />}>
      <Contenido params={params} />
    </Suspense>
  );
}
