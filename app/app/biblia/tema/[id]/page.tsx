import { Suspense } from "react";
import { VersiculosTema } from "./VersiculosTema";

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VersiculosTema id={id} />;
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="-mx-5 h-64 animate-pulse rounded-b-[var(--radius-noche)] bg-[var(--surface-2)]" aria-busy="true" />}>
      <Contenido params={params} />
    </Suspense>
  );
}
