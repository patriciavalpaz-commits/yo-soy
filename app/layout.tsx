import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { RegistrarSW } from "@/components/comun/RegistrarSW";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yo Soy — Tu pausa de 3 minutos con Dios",
  description:
    "Versículo, oración y reflexión para lo que sientes hoy, en 3 minutos. La Biblia Reina-Valera 1909 completa, gratis para siempre.",
  appleWebApp: { capable: true, title: "Yo Soy", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f8f1e6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${fraunces.variable} ${figtree.variable}`}>
      <body className="min-h-dvh">
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
