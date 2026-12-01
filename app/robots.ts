import type { MetadataRoute } from "next";

const SITIO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yosoycondios.com";

// La app interna, el acceso y los avisos del servidor no se indexan; la página de ventas y las legales sí.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/api", "/auth", "/entrar"] }],
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
