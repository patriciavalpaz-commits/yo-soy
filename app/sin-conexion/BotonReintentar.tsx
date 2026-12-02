"use client";

import { BotonPrincipal } from "@/components/onboarding/piezas";

export function BotonReintentar() {
  return <BotonPrincipal onClick={() => window.location.reload()}>Volver a intentar</BotonPrincipal>;
}
