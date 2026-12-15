"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const TRADES = [
  { slug: "plombier", label: "Plomberie" },
  { slug: "electricien", label: "Électricité" },
  { slug: "renovation", label: "Rénovation" },
  { slug: "peintre", label: "Peinture" },
  { slug: "couvreur", label: "Toiture" },
  { slug: "chauffagiste", label: "Chauffage" },
  { slug: "menuisier", label: "Menuiserie" },
  { slug: "macon", label: "Maçonnerie" },
];

const CITIES = [
  { slug: "paris", label: "Paris" },
  { slug: "lyon", label: "Lyon" },
  { slug: "marseille", label: "Marseille" },
  { slug: "lille", label: "Lille" },
  { slug: "bordeaux", label: "Bordeaux" },
  { slug: "toulouse", label: "Toulouse" },
  { slug: "nice", label: "Nice" },
  { slug: "nantes", label: "Nantes" },
  { slug: "strasbourg", label: "Strasbourg" },
  { slug: "montpellier", label: "Montpellier" },
  { slug: "rennes", label: "Rennes" },
  { slug: "grenoble", label: "Grenoble" },
  { slug: "dijon", label: "Dijon" },
  { slug: "angers", label: "Angers" },
];

export function HomeStart() {
  const router = useRouter();
  const [trade, setTrade] = useState(TRADES[0].slug);
  const [city, setCity] = useState(CITIES[0].slug);

  return (
    <form
      id="demander"
      className="home-form"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(`/devis/${trade}/${city}`);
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
        <select id="ville" value={city} onChange={(event) => setCity(event.target.value)}>
          {CITIES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <button className="home-btn" type="submit">
        Estimation gratuite
      </button>
    </form>
  );
}
