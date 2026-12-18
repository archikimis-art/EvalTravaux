"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SEO_CITIES, cityName } from "../config/seo";
import { TRADES } from "../config/trades";

function fold(value: string): string {
  return value.trim().toLocaleLowerCase("fr-FR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function knownCity(value: string): string | null {
  const wanted = fold(value);
  if (!wanted) return null;
  for (const slug of SEO_CITIES) {
    if (wanted === slug || wanted === fold(cityName(slug))) return slug;
  }
  return null;
}

export function HomeStart() {
  const router = useRouter();
  const [trade, setTrade] = useState(TRADES[0]?.slug ?? "plombier");
  const [city, setCity] = useState("");

  return (
    <form
      id="demander"
      className="home-form"
      onSubmit={(event) => {
        event.preventDefault();
        const place = city.trim();
        if (!place) return;
        const slug = knownCity(place);
        if (slug) {
          router.push(`/devis/${trade}/${slug}`);
          return;
        }
        router.push(`/devis/${trade}?ville=${encodeURIComponent(place)}`);
      }}
    >
      <div>
        <label htmlFor="metier">Métier</label>
        <select id="metier" value={trade} onChange={(event) => setTrade(event.target.value)}>
          {TRADES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="ville">Ville</label>
        <input
          id="ville"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Votre ville"
          autoComplete="address-level2"
          required
        />
      </div>
      <button className="home-btn" type="submit">
        Estimation gratuite
      </button>
    </form>
  );
}
