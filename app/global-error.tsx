"use client";

// Último recurso: si falla hasta la estructura del sitio. Lleva su propio <html> y estilos mínimos escritos
// (aquí no cargan las variables de la marca), con los mismos colores de la paleta Amanecer.
import { useEffect } from "react";
import { reportarError } from "@/lib/analitica";

export default function ErrorGlobal({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportarError(error.message || "Error sin mensaje", `global${error.digest ? ` · ${error.digest}` : ""}`);
  }, [error]);

  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#F8F1E6", color: "#2B1D12", fontFamily: "Georgia, serif", textAlign: "center", padding: 24 }}>
        <div style={{ maxWidth: 360 }}>
          <h1 style={{ fontSize: 30, margin: 0 }}>Algo se atoró</h1>
          <p style={{ fontFamily: "Arial, sans-serif", fontSize: 16, lineHeight: 1.5, color: "#6B5444" }}>No pudimos abrir Yo Soy. Inténtalo otra vez en un momento.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, minHeight: 48, padding: "0 24px", border: 0, borderRadius: 12, background: "#2B1D12", color: "#F8F1E6", fontSize: 16, fontWeight: 700 }}
          >
            Volver a intentar
          </button>
        </div>
      </body>
    </html>
  );
}
