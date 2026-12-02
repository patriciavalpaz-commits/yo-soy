// Se muestra cuando no hay internet y la página pedida no estaba guardada en el celular (la sirve public/sw.js).
import type { Metadata } from "next";
import { WifiSlash } from "@phosphor-icons/react/dist/ssr";
import { Resalta } from "@/components/onboarding/piezas";
import { PantallaAviso } from "@/components/comun/PantallaAviso";
import { BotonReintentar } from "./BotonReintentar";

export const metadata: Metadata = { title: "Sin conexión — Yo Soy", robots: { index: false } };

export default function SinConexion() {
  return (
    <PantallaAviso
      icono={<WifiSlash size={32} weight="duotone" aria-hidden="true" />}
      titulo={
        <>
          Estás <Resalta>sin internet</Resalta>
        </>
      }
      texto="Tu racha y tus pausas siguen guardadas. Las páginas y los libros de la Biblia que ya abriste se pueden leer sin conexión."
    >
      <BotonReintentar />
    </PantallaAviso>
  );
}
