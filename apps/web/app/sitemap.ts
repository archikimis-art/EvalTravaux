import type { MetadataRoute } from "next";
import { SEO_CITIES } from "../config/seo";
import { TRADES } from "../config/trades";
import { SITE_URL } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: new URL(path, SITE_URL).href,
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  });

  return [
    page("/", 1),
    page("/artisans", 0.6),
    page("/contact", 0.4),
    page("/pro", 0.7),
    page("/acces-pro", 0.6),
    page("/pro/inscription", 0.4),
    page("/mentions-legales", 0.2),
    page("/cgu", 0.2),
    page("/cgv", 0.2),
    page("/politique-confidentialite", 0.2),
    page("/cookies", 0.2),
    ...TRADES.map((trade) => page(`/pro/${trade.slug}`, 0.7)),
    ...TRADES.map((trade) => page(`/devis/${trade.slug}`, 0.8)),
    ...TRADES.flatMap((trade) => SEO_CITIES.map((city) => page(`/devis/${trade.slug}/${city}`, 0.6))),
  ];
}
