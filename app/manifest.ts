import type { MetadataRoute } from "next";

// Lo que el celular necesita para instalar Yo Soy como app (ícono en la pantalla de inicio, abre sin barra del navegador).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Yo Soy — Tu pausa con Dios",
    short_name: "Yo Soy",
    description: "Versículo, oración y reflexión para lo que sientes hoy, en 3 minutos.",
    lang: "es",
    start_url: "/app?src=app_instalada",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8f1e6",
    theme_color: "#f8f1e6",
    icons: [
      { src: "/iconos/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/iconos/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
