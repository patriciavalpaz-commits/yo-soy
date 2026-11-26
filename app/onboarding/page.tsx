import type { Metadata } from "next";
import { Recorrido } from "./Recorrido";

export const metadata: Metadata = { title: "Tu primera pausa — Yo Soy" };

export default function Onboarding() {
  return <Recorrido />;
}
