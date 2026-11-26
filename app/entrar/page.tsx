import type { Metadata } from "next";
import { Suspense } from "react";
import { Entrar } from "./Entrar";

export const metadata: Metadata = { title: "Guarda tu pausa — Yo Soy" };

export default function PaginaEntrar() {
  return (
    <Suspense>
      <Entrar />
    </Suspense>
  );
}
