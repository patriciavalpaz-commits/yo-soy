import type { MetadataRoute } from "next";

const SITIO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yosoycondios.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITIO}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITIO}/planes`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITIO}/reembolsos`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITIO}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITIO}/terminos`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
