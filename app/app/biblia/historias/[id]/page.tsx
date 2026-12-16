import { Suspense } from "react";
import { LectorHistoria } from "./LectorHistoria";

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LectorHistoria id={id} />;
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="-mx-5 h-80 animate-pulse rounded-b-[var(--radius-noche)] bg-[var(--surface-2)]" aria-busy="true" />}>
      <Contenido params={params} />
    </Suspense>
  );
}
