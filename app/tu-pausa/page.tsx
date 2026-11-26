import type { Metadata } from "next";
import { PrimeraPausa } from "./PrimeraPausa";

export const metadata: Metadata = { title: "Tu primera pausa — Yo Soy" };

export default function TuPausa() {
  return <PrimeraPausa />;
}
