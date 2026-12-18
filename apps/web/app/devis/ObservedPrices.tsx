"use client";

import { useEffect, useState } from "react";
import type { PriceBand } from "../../config/trades";

type ObservedBand = { low: number; high: number; unit: string };
type ObservedWork = { work?: string; published?: ObservedBand | null };

export function ObservedPrices({ slug, prices }: { slug: string; prices: PriceBand[] }) {
  const [bands, setBands] = useState(prices);

  useEffect(() => {
    setBands(prices);
    const controller = new AbortController();
    fetch(`/api/observations?trade=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!Array.isArray(data?.works)) return;
        const published = new Map<string, ObservedBand>();
        for (const item of data.works as ObservedWork[]) {
          if (item.work && item.published) published.set(item.work, item.published);
        }
        setBands(prices.map((band) => {
          const hit = published.get(band.label);
          if (!hit) return band;
          const unit = hit.unit === "forfait" ? "" : ` / ${hit.unit}`;
          return {
            ...band,
            range: `${hit.low.toLocaleString("fr-FR")} € – ${hit.high.toLocaleString("fr-FR")} € HT${unit}`,
          };
        }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [slug, prices]);

  const priced = bands.filter((band) => band.range.includes("€"));
  if (priced.length === 0) return null;

  return (
    <ul className="quote-prices">
      {priced.map((band) => (
        <li key={band.label}>
          <span>{band.label}</span>
          <strong>{band.range}</strong>
        </li>
      ))}
    </ul>
  );
}
