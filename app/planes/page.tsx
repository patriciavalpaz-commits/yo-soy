import type { Metadata } from "next";
import { Planes } from "./Planes";

export const metadata: Metadata = { title: "Tu plan — Yo Soy" };

export default function PaginaPlanes() {
  return <Planes />;
}
