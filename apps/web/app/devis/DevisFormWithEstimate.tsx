"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PriceBand } from "../../config/trades";
import { isEmail, normalizeFrPhone } from "../../lib/intake";
import { billText, billTotals, buildBill, type BillLine } from "../../lib/workBreakdown";

export type EstimateLine = { label: string; amount: number };
export type EstimateResult = {
  lines: EstimateLine[];
  total: number;
  basis?: string;
  rangeLow?: number;
  rangeHigh?: number;
  sourceUrl?: string;
  sourceTitle?: string;
  indexNote?: string;
  pricedAs?: "ht" | "published" | "observation";
  forWork?: string;
  perUnit?: string;
  sampleSize?: number;
  period?: string;
  observationCount?: number;
  observationNeeded?: number;
};

const BUDGETS = ["Moins de 5 000 €", "5 000 € – 20 000 €", "Plus de 20 000 €"];

function budgetForAmount(low: number, high: number): string {
  const mid = (low + high) / 2;
  if (mid < 5000) return BUDGETS[0];
  if (mid > 20000) return BUDGETS[2];
  return BUDGETS[1];
}

type Props = {
  tradeLabel: string;
  cityLabel: string;
  defaultCity: string;
  workTypes: string[];
  prices: PriceBand[];
};

const STEPS = ["Travaux", "Chantier", "Lieu", "Contact"];
const WHEN = ["Dès que possible", "Dans le mois", "Pas de date fixe"];

type Measure = { label: string; hint: string; placeholder: string; unit: "m2" | "count" | "length" };
type ChantierAsk = {
  measure: Measure | null;
  roomsLabel?: string;
  roomsHint?: string;
  choices?: { legend: string; options: string[] };
  access?: { legend: string; options: string[] };
  textLabel: string;
  textHint: string;
  countsForPrice: boolean;
  scalesPrice?: boolean;
};

function chantierAsk(trade: string, work: string): ChantierAsk {
  const name = trade.toLowerCase();
  const job = work.toLowerCase();
  const text = (textLabel: string, textHint: string, measure: Measure | null, countsForPrice: boolean, choices?: ChantierAsk["choices"], roomsLabel?: string, roomsHint?: string): ChantierAsk => ({
    measure,
    roomsLabel,
    roomsHint,
    choices,
    textLabel,
    textHint,
    countsForPrice,
  });

  if (job === "autre") {
    return text(
      "Décrivez les travaux",
      "Exemple : ce qui n'entre dans aucune rubrique, avec les dimensions si vous les avez.",
      null,
      false,
    );
  }

  if (name.includes("plomb")) {
    if (job.includes("salle")) {
      return text(
        "Décrivez la salle de bains actuelle",
        "Exemple : baignoire des années 90, carrelage à enlever, évacuation au sol déjà là.",
        { label: "Surface de la salle de bains (m²)", hint: "Cette pièce seulement, pas l'appartement. 2 m de long × 2,50 m de large = 5 m².", placeholder: "5", unit: "m2" },
        false,
        { legend: "Que faut-il faire ?", options: ["Douche à la place de la baignoire", "Refaire la douche", "Meuble et vasque", "WC dans la pièce", "Tout refaire"] },
      );
    }
    if (job.includes("dépannage") || job.includes("depannage")) {
      return text(
        "Depuis quand, et que se passe-t-il ?",
        "Exemple : fuite sous l'évier depuis hier, l'eau est coupée.",
        null,
        false,
        { legend: "Où est le problème ?", options: ["Cuisine", "Salle de bains", "WC", "Chauffe-eau", "Canalisation"] },
      );
    }
    if (job.includes("thermodynamique") || job.includes("solaire") || job.includes("combin") || job.includes("chauffe")) {
      return text(
        "L'eau chaude actuelle",
        "Exemple : chauffe-eau électrique de 200 litres, dans un placard, il a 15 ans.",
        null,
        false,
        { legend: "Aujourd'hui", options: ["Chauffe-eau électrique", "Chaudière", "Déjà solaire", "Je ne sais pas"] },
      );
    }
    if (job.includes("eau") || job.includes("réseau") || job.includes("reseau")) {
      return text(
        "Quels réseaux ?",
        "Exemple : eau froide et chaude à reprendre, évacuation de la cuisine trop lente.",
        null,
        false,
        { legend: "Quoi ?", options: ["Eau froide", "Eau chaude", "Évacuations", "L'ensemble"] },
      );
    }
    if (job.includes("plomberie")) {
      return text(
        "L'installation actuelle",
        "Exemple : colonne ancienne, cuisine et salle de bains, logement occupé.",
        null,
        false,
        { legend: "L'ampleur", options: ["Une pièce", "Plusieurs pièces", "Tout le logement"] },
      );
    }
    return text(
      "Quel appareil, et où est-il ?",
      "Exemple : chauffe-eau électrique de 200 litres, dans un placard, il a 15 ans.",
      null,
      false,
      { legend: "Quel équipement remplacer ?", options: ["Chauffe-eau", "WC", "Lavabo ou vasque", "Évier", "Robinetterie"] },
    );
  }

  if (name.includes("lectricien")) {
    if (job.includes("dépannage") || job.includes("depannage")) {
      return text(
        "Quel symptôme ?",
        "Exemple : le disjoncteur saute le soir, dans la cuisine.",
        null,
        false,
        { legend: "Où ?", options: ["Une pièce", "Plusieurs pièces", "Tout le logement", "Le tableau"] },
      );
    }
    if (job.includes("tableau")) {
      return text(
        "Le tableau actuel",
        "Exemple : tableau à fusibles, pas de différentiel, appartement des années 70.",
        null,
        false,
        undefined,
        "Nombre de pièces du logement",
        "Celles que le tableau alimente. Pas les couloirs ni les WC séparés.",
      );
    }
    if (job.includes("cuisine")) {
      return text(
        "La cuisine",
        "Exemple : pas de terre, prises derrière l'évier, on reste dans le logement.",
        { label: "Surface de la cuisine (m²)", hint: "La cuisine seulement. 3 m × 2,50 m = 7,5 m².", placeholder: "8", unit: "m2" },
        true,
      );
    }
    if (job.includes("salle")) {
      return text(
        "La salle de bains",
        "Exemple : une seule prise, éclairage au-dessus du lavabo, volume autour de la douche.",
        { label: "Surface de la salle de bains (m²)", hint: "Cette pièce seulement. 2 m × 2,50 m = 5 m².", placeholder: "5", unit: "m2" },
        true,
      );
    }
    if (job.includes("horaire") || job.includes("consuel") || job.includes("diagnostic") || job.includes("compteur") || job.includes("garage")) {
      return text(
        "Le besoin",
        job.includes("horaire")
          ? "Exemple : une demi-journée pour ajouter des prises, fournitures déjà achetées."
          : "Exemple : tableau déjà changé, il manque l'attestation, ou le compteur est dans un placard.",
        job.includes("garage") ? null : null,
        false,
      );
    }
    return text(
      "Le logement",
      job.includes("nouvelle")
        ? "Exemple : appartement vide, à équiper entièrement, occupé ou non."
        : "Exemple : fils en tissu, pas de terre, on reste dans le logement pendant les travaux.",
      { label: "Surface au sol du logement (m²)", hint: "Tout le logement, pas une seule pièce. 4 m × 5 m = 20 m².", placeholder: "70", unit: "m2" },
      true,
      undefined,
      "Nombre de pièces du logement",
      "Les pièces habitables. Pas les couloirs ni les WC séparés.",
    );
  }

  if (name.includes("rénovation") || name.includes("renovation")) {
    return text(
      "Ce qui doit changer",
      "Exemple : cuisine et salle de bains à refaire, électricité d'origine, on vit sur place.",
      { label: "Surface au sol du logement (m²)", hint: "La maison concernée. Le coût affiché est un montant observé, il ne se multiplie pas par cette surface.", placeholder: "100", unit: "m2" },
      false,
      undefined,
      "Nombre de pièces concernées",
      "Seulement les pièces du chantier.",
    );
  }

  if (name.includes("peintre")) {
    if (job.includes("porte")) {
      return { ...text(
        "Les portes",
        "Exemple : cinq portes intérieures, bois verni à peindre, pas la porte d'entrée.",
        { label: "Nombre de portes", hint: "Les portes à peindre, pas les mètres carrés des murs.", placeholder: "5", unit: "count" },
        false,
      ), scalesPrice: true };
    }
    const oneRoom = job.includes("pièce") || job.includes("piece");
    return text(
      "L'état des murs",
      "Exemple : papier peint à décoller, trous à reboucher, plafond jauni.",
      {
        label: oneRoom ? "Surface des murs et du plafond de la pièce (m²)" : "Surface des murs et plafonds à peindre (m²)",
        hint: oneRoom
          ? "Cette pièce seulement, pas le sol. Un mur de 4 m × 2,50 m = 10 m². Ajoutez le plafond."
          : "Additionnez les murs et plafonds des pièces à peindre. Pas le sol.",
        placeholder: oneRoom ? "35" : "120",
        unit: "m2",
      },
      true,
    );
  }

  if (name.includes("plâtrier") || name.includes("platrier")) {
    return text(
      "L'état des supports",
      "Exemple : fissures au plafond du séjour, enduit qui sonne creux.",
      { label: "Surface des murs et plafonds à enduire (m²)", hint: "Les surfaces à traiter, pas le sol du logement. Un mur de 4 m × 2,50 m = 10 m².", placeholder: "20", unit: "m2" },
      true,
    );
  }

  if (name.includes("plaquiste")) {
    if (job.includes("rampant")) {
      return text("Les rampants", "Exemple : combles aménagés, isolation entre chevrons.", { label: "Surface de rampants (m²)", hint: "La surface de toiture isolée, pas le sol de la maison.", placeholder: "40", unit: "m2" }, true);
    }
    if (job.includes("plancher")) {
      return text("Le plancher", "Exemple : plancher bas sur cave, accessible par-dessous.", { label: "Surface de plancher (m²)", hint: "Le plancher à isoler, pas les murs.", placeholder: "50", unit: "m2" }, true);
    }
    if (job.includes("comble")) {
      return text("Les combles", "Exemple : combles perdus accessibles, isolation actuelle tassée.", { label: "Surface de combles (m²)", hint: "Le plancher des combles, pas la surface des murs. 8 m × 10 m = 80 m².", placeholder: "60", unit: "m2" }, true);
    }
    if (job.includes("cloison")) {
      return text("La cloison", "Exemple : séparer un séjour, porte à prévoir, hauteur sous plafond 2,50 m.", { label: "Longueur de cloison (m)", hint: "La longueur au sol. 4 m de cloison, pas la surface de l'appartement.", placeholder: "4", unit: "length" }, false);
    }
    if (job.includes("plafond")) {
      return text("Le plafond", "Exemple : salon et couloir, spots à prévoir.", { label: "Surface de plafond (m²)", hint: "Le plafond à créer, pas le sol de tout le logement.", placeholder: "18", unit: "m2" }, false);
    }
    return text("Les murs à doubler", "Exemple : murs donnant sur l'extérieur, isolation voulue.", { label: "Surface des murs à doubler (m²)", hint: "Les murs concernés. 5 m de long × 2,50 m de haut = 12,5 m².", placeholder: "25", unit: "m2" }, true);
  }

  if (name.includes("carreleur")) {
    const shower = job.includes("douche");
    return {
      ...text(
      shower ? "La douche actuelle" : "L'existant",
      shower ? "Exemple : receveur à remplacer, murs faïencés jusqu'à 2 m." : "Exemple : ancien carrelage à déposer, chape à ragréer.",
      {
        label: shower ? "Surface sol et murs de la douche (m²)" : "Surface à carreler (m²)",
        hint: shower ? "Sol de la douche plus les murs à faïencer. Pas la salle de bains entière si seul le coin douche change." : "Seulement les sols ou les murs qui recevront le carrelage.",
        placeholder: shower ? "8" : "12",
        unit: "m2",
      },
      true,
      { legend: "Où ?", options: ["Sol", "Murs et faïence", "Douche", "Sol et murs"] },
      ),
    };
  }

  if (name.includes("couvreur")) {
    if (job.includes("fuite")) {
      return text("Où l'eau entre-t-elle ?", "Exemple : autour de la cheminée, par forte pluie, combles accessibles.", null, false, { legend: "La couverture", options: ["Tuiles", "Ardoises", "Zinc", "Toit plat", "Je ne sais pas"] });
    }
    return text("La toiture", "Exemple : tuiles poreuses, quelques-unes cassées, pas d'échafaudage.", { label: "Surface de toiture en pente (m²)", hint: "Le toit, pas l'emprise au sol de la maison. Une maison de 10 m × 8 m au sol a souvent 90 à 110 m² de toit.", placeholder: "90", unit: "m2" }, false);
  }

  if (name.includes("maçon") || name.includes("macon")) {
    const access = { legend: "Accès du chantier", options: ["Accès facile", "Accès difficile", "Gravats à évacuer"] };
    const ask = (body: ChantierAsk, choices?: ChantierAsk["choices"]) => ({ ...body, choices, access });
    if (job.includes("chape")) {
      return ask(text("Le sol", "Exemple : carrelage à déposer, pièce de plain-pied, chape de 5 cm.", { label: "Surface de la chape (m²)", hint: "La surface à couler, pas celle de toute la maison.", placeholder: "20", unit: "m2" }, false), { legend: "Quelle chape ?", options: ["Chape traditionnelle", "Chape fluide", "Ragréage"] });
    }
    if (job.includes("dalle") || job.includes("extension") || job.includes("fondation")) {
      return ask(text("L'ouvrage", "Exemple : extension de 20 m² sur terre-plein, accès camion possible.", { label: "Surface de la dalle (m²)", hint: "La surface à créer, pas celle de la maison existante.", placeholder: "20", unit: "m2" }, false), { legend: "Lequel ?", options: ["Dalle", "Fondations", "Extension"] });
    }
    if (job.includes("chaînage") || job.includes("chainage") || job.includes("linteau") || job.includes("pilier") || job.includes("surélévation") || job.includes("surelevation")) {
      return ask(text("L'ouvrage", "Exemple : linteau au-dessus d'une baie, mur en parpaing.", { label: "Longueur de l'ouvrage (m)", hint: "Le linéaire du chaînage, du linteau ou du pilier.", placeholder: "3", unit: "length" }, false), { legend: "Lequel ?", options: ["Chaînage", "Linteau", "Pilier", "Surélévation"] });
    }
    if (job.includes("ouverture")) {
      return ask(text("Le mur", "Exemple : ouvrir la cuisine sur le séjour, largeur 2,40 m.", { label: "Largeur de l'ouverture (m)", hint: "La largeur du passage voulu. 2,40 m pour une baie, pas la surface du logement.", placeholder: "2,4", unit: "length" }, false), { legend: "Quelle ouverture ?", options: ["Fenêtre", "Porte", "Porte-fenêtre ou baie", "Agrandissement"] });
    }
    if (job.includes("démolition") || job.includes("demolition")) {
      return ask(text("Le mur à déposer", "Exemple : cloison de cuisine, gravats à sortir par l'escalier.", { label: "Longueur du mur (m)", hint: "Le linéaire à démolir, pas la maison entière.", placeholder: "4", unit: "length" }, false), { legend: "Quel mur ?", options: ["Cloison", "Mur porteur", "Mur de clôture", "Je ne sais pas"] });
    }
    if (job.includes("reprise") || job.includes("fissure") || job.includes("consolidation") || job.includes("sous-œuvre") || job.includes("sous-oeuvre")) {
      return ask(text("Le désordre", "Exemple : fissure en escalier sur le pignon, côté rue.", { label: "Longueur concernée (m)", hint: "Le linéaire abîmé, pas la maison entière.", placeholder: "3", unit: "length" }, false), { legend: "Quelle reprise ?", options: ["Fissure", "Consolidation", "Reprise en sous-œuvre"] });
    }
    if (job.includes("terrasse") || job.includes("allée") || job.includes("allee") || job.includes("garage")) {
      return ask(text("L'extérieur", "Exemple : terrasse derrière la maison, légère pente, pas de revêtement choisi.", { label: "Surface (m²)", hint: "La terrasse, l'allée ou la descente, pas le jardin entier.", placeholder: "25", unit: "m2" }, false), { legend: "Lequel ?", options: ["Terrasse", "Allée", "Descente de garage", "Bordures"] });
    }
    if (job.includes("clôture") || job.includes("cloture") || job.includes("muret") || job.includes("soutènement") || job.includes("soutenement")) {
      return ask(text("L'ouvrage", "Exemple : muret de clôture en limite, terrain en pente.", { label: "Longueur (m)", hint: "Le linéaire de clôture, de muret ou de soutènement.", placeholder: "12", unit: "length" }, false), { legend: "Lequel ?", options: ["Clôture", "Muret", "Soutènement", "Escalier extérieur"] });
    }
    if (job.includes("enduit") || job.includes("crépi") || job.includes("crepi") || job.includes("façade") || job.includes("facade")) {
      return ask(text("La façade", "Exemple : crépi fissuré sur le pignon, maison de plain-pied.", { label: "Surface d'enduit (m²)", hint: "Les murs à enduire, pas l'emprise au sol. Une façade de 10 m × 6 m = 60 m², moins les ouvertures.", placeholder: "60", unit: "m2" }, false), { legend: "Quelle finition ?", options: ["Enduit", "Crépi", "Reprise localisée"] });
    }
    if (job.includes("humidité") || job.includes("humidite") || job.includes("drainage") || job.includes("étanchéité") || job.includes("etanche")) {
      return ask(text("Le désordre", "Exemple : bas de mur humide côté jardin, pas de drain visible.", { label: "Longueur concernée (m)", hint: "Le linéaire humide ou à drainer, pas toute la maison.", placeholder: "8", unit: "length" }, false), { legend: "Lequel ?", options: ["Humidité", "Étanchéité", "Drainage"] });
    }
    return ask(text("Le mur", "Exemple : mur de refend en parpaing, hauteur d'étage.", { label: "Longueur du mur (m)", hint: "Le linéaire à monter, pas la surface du logement.", placeholder: "5", unit: "length" }, false), { legend: "Quel mur ?", options: ["Mur extérieur", "Cloison", "Mur porteur", "Je ne sais pas"] });
  }

  if (name.includes("menuisier")) {
    if (job.includes("porte-fenêtre") || job.includes("porte-fenetre") || job.includes("fenêtre") || job.includes("fenetre") || (job.includes("porte") && !job.includes("agencement"))) {
      const opening = job.includes("porte-fenêtre") || job.includes("porte-fenetre") ? "portes-fenêtres" : job.includes("porte") ? "portes" : "fenêtres";
      return { ...text(`Les ${opening}`, "Exemple : bois simple vitrage, salon et chambres.", { label: "Nombre d'ouvertures", hint: "Les ouvertures à changer, pas les mètres carrés du logement.", placeholder: "4", unit: "count" }, false), scalesPrice: true };
    }
    if (job.includes("parquet") || job.includes("ponçage") || job.includes("vitrif")) {
      return text(
        job.includes("parquet") ? "Le sol" : "Le parquet actuel",
        job.includes("parquet") ? "Exemple : ancien carrelage, pièce sèche, parquet déjà choisi." : "Exemple : parquet ancien, rayures, pas de dépose.",
        { label: "Surface de sol (m²)", hint: "Le sol à traiter, pas les murs. 4 m × 5 m = 20 m².", placeholder: "20", unit: "m2" },
        true,
      );
    }
    if (job.includes("porte")) {
      return text("La porte", "Exemple : porte d'entrée palière, blindage voulu, dimensions standard.", null, false, { legend: "Laquelle ?", options: ["Porte d'entrée", "Porte palière", "Portes intérieures", "Porte de garage"] });
    }
    return text("L'agencement", "Exemple : dressing sur un mur de 3 m, portes coulissantes.", { label: "Largeur à aménager (m)", hint: "Le linéaire du meuble, pas la surface de la pièce.", placeholder: "3", unit: "length" }, false);
  }

  if (name.includes("chauffag")) {
    if (job.includes("entretien") || job.includes("dépannage") || job.includes("depannage")) {
      return text("Le symptôme ou le dernier entretien", "Exemple : chaudière gaz qui se met en sécurité, dernier entretien il y a deux ans.", null, false, { legend: "L'installation", options: ["Chaudière gaz", "Chaudière fioul", "Pompe à chaleur", "Radiateurs électriques"] });
    }
    if (job.includes("sol")) {
      return text(
        "Le sol à chauffer",
        "Exemple : rez-de-chaussée, chape à refaire, chauffage actuel au gaz.",
        { label: "Surface de sol chauffé (m²)", hint: "Le sol qui recevra le chauffage, pas l'étage s'il n'est pas concerné.", placeholder: "50", unit: "m2" },
        true,
      );
    }
    return text(
      "Le chauffage actuel",
      "Exemple : chaudière gaz de 20 ans, 8 radiateurs, maison sur deux niveaux.",
      { label: "Surface à chauffer (m²)", hint: "La surface habitable du logement, pas le garage ni le jardin.", placeholder: "90", unit: "m2" },
      false,
    );
  }

  if (name.includes("serrur")) {
    return text("La porte", "Exemple : porte palière en bois, cylindre bloqué, je suis dehors.", null, false, { legend: "La situation", options: ["Bloqué dehors", "Changer le cylindre", "Porte blindée", "Serrure multipoints"] });
  }

  if (name.includes("terrass")) {
    return text("Le terrain", "Exemple : accès étroit, terre à évacuer, réseau inconnu.", { label: "Surface au sol à terrasser (m²)", hint: "La zone des engins, pas la surface de la maison.", placeholder: "40", unit: "m2" }, false);
  }

  if (name.includes("paysag")) {
    return text("Le jardin aujourd'hui", "Exemple : pelouse fatiguée, pas d'arrosage, accès par le garage.", { label: "Surface de jardin concernée (m²)", hint: "La partie à traiter, pas la maison.", placeholder: "80", unit: "m2" }, false);
  }

  if (name.includes("architecte")) {
    return text("Le programme", "Exemple : surélever d'un étage, deux chambres et une salle de bains.", { label: "Surface de plancher du projet (m²)", hint: "La surface créée ou transformée, pas forcément toute la maison.", placeholder: "40", unit: "m2" }, false);
  }

  if (name.includes("ravalement")) {
    if (job.includes("nettoyage")) {
      return text("La façade", "Exemple : crépi encrassé, maison de deux étages, pas de fissure ouverte.", { label: "Surface de façade (m²)", hint: "Les murs extérieurs. 10 m de large × 6 m de haut = 60 m².", placeholder: "60", unit: "m2" }, false);
    }
    return text(
      job.includes("extérieur") || job.includes("exterieur") || job.includes("isolation") ? "Les murs à isoler" : "La façade",
      "Exemple : crépi fissuré, maison de deux étages, rue passante.",
      { label: "Surface de façade (m²)", hint: "Les murs extérieurs. 10 m de large × 6 m de haut = 60 m². Pas la surface intérieure.", placeholder: "60", unit: "m2" },
      true,
    );
  }

  if (name.includes("ventilation")) {
    return text("L'air aujourd'hui", "Exemple : pas de VMC, buée sur les vitres, moisissures dans la salle de bains.", { label: "Nombre de pièces humides", hint: "Cuisine, salles de bains et WC. Pas la surface du séjour.", placeholder: "3", unit: "count" }, false);
  }

  return text(
    "Le chantier",
    "Décrivez l'existant et le résultat voulu.",
    { label: "Surface concernée (m²)", hint: "Précisez dans le texte s'il s'agit d'une pièce ou de tout le logement.", placeholder: "20", unit: "m2" },
    false,
  );
}

function parseBand(range: string): { low: number; high: number } | null {
  const nums = (range.match(/\d[\d\s]*/g) ?? [])
    .map((value) => parseInt(value.replace(/\s/g, ""), 10))
    .filter((value) => !Number.isNaN(value));
  if (nums.length === 0) return null;
  return { low: nums[0], high: nums[1] ?? nums[0] };
}

export function DevisFormWithEstimate({ tradeLabel, cityLabel, defaultCity, workTypes, prices }: Props) {
  const [step, setStep] = useState(0);
  const [description, setDescription] = useState("");
  const [describing, setDescribing] = useState(false);
  const [describeNote, setDescribeNote] = useState("");
  const [workType, setWorkType] = useState(workTypes[0] ?? "Travaux");
  const [surface, setSurface] = useState("");
  const [numberOfRooms, setNumberOfRooms] = useState("");
  const [detailChoice, setDetailChoice] = useState("");
  const [accessChoice, setAccessChoice] = useState("");
  const [budget, setBudget] = useState("5 000 € – 20 000 €");
  const [when, setWhen] = useState(WHEN[0]);
  const [location, setLocation] = useState(defaultCity);
  const [postalCode, setPostalCode] = useState("");
  const [street, setStreet] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [rgpdConsent, setRgpdConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState<string | null>(null);
  const [vatChoice, setVatChoice] = useState<10 | 20 | null>(null);
  const estimateToken = useRef(0);
  const budgetTouched = useRef(false);

  const asked = chantierAsk(tradeLabel, workType);
  const quantity = parseFloat(surface.replace(",", ".").replace(/\s/g, ""));
  const bill = useMemo(
    () => buildBill({ trade: tradeLabel, work: workType, quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : null }),
    [tradeLabel, workType, quantity],
  );
  const band = prices.find((item) => item.label === workType) ?? prices[Math.max(0, workTypes.indexOf(workType))] ?? prices[0];
  const pricesAreHt = Boolean(band?.range.includes("HT"));
  const vatRate = vatChoice ?? (workType.toLowerCase().includes("nouvelle installation") ? 20 : 10);

  useEffect(() => {
    estimateToken.current += 1;
    budgetTouched.current = false;
    setSurface("");
    setNumberOfRooms("");
    setDetailChoice("");
    setAccessChoice("");
    setDescription("");
    setDescribeNote("");
    setEstimate(null);
    const selected = prices.find((item) => item.label === workType) ?? prices[Math.max(0, workTypes.indexOf(workType))];
    const unitPrice = Boolean(selected?.range.match(/\/\s*(m²|ouverture|fenêtre|porte)/));
    const parsed = selected && !unitPrice ? parseBand(selected.range) : null;
    if (parsed) setBudget(budgetForAmount(parsed.low, parsed.high));
    void loadEstimate("");
  }, [workType, prices, workTypes]);
  const money = (amount: number) => `${amount.toLocaleString("fr-FR")} €`;
  const live = useMemo(() => {
    const rate = 1 + vatRate / 100;
    const asRange = (low: number, high: number) => {
      const ttcLow = Math.round(low * rate);
      const ttcHigh = Math.round(high * rate);
      return {
        ht: `${low.toLocaleString("fr-FR")} € – ${high.toLocaleString("fr-FR")} € HT`,
        ttc: `${ttcLow.toLocaleString("fr-FR")} € – ${ttcHigh.toLocaleString("fr-FR")} € TTC`,
      };
    };
    if (estimate?.pricedAs === "observation" && estimate.rangeLow && estimate.rangeHigh) {
      const suffix = estimate.perUnit ? ` HT / ${estimate.perUnit}` : " HT";
      return {
        ht: `${estimate.rangeLow.toLocaleString("fr-FR")} € – ${estimate.rangeHigh.toLocaleString("fr-FR")} €${suffix}`,
        ttc: `Observation EvalTravaux, ${estimate.period}, ${estimate.sampleSize} devis.`,
      };
    }
    if (estimate?.rangeLow && estimate.rangeHigh && estimate.rangeLow === estimate.rangeHigh) {
      const unit = estimate.pricedAs === "ht" ? " HT" : "";
      return { ht: `${estimate.rangeLow.toLocaleString("fr-FR")} €${unit}`, ttc: "Montant observé, pas une fourchette." };
    }
    if (estimate?.rangeLow && estimate.rangeHigh) {
      if (estimate.pricedAs === "published") {
        return {
          ht: `${estimate.rangeLow.toLocaleString("fr-FR")} € – ${estimate.rangeHigh.toLocaleString("fr-FR")} €`,
          ttc: "Montant de la page citée, actualisé. Elle ne précise pas HT ou TTC.",
        };
      }
      return asRange(estimate.rangeLow, estimate.rangeHigh);
    }
    const parsed = band ? parseBand(band.range) : null;
    if (!parsed) return { ht: band?.range ?? "", ttc: "" };
    const surfaceValue = parseInt(surface, 10);
    const perSquare = Boolean(band?.range.includes("/ m²"));
    const perOpening = Boolean(band?.range.includes("/ ouverture") || band?.range.includes("/ fenêtre") || band?.range.includes("/ porte"));
    const factor = ((perSquare && asked.countsForPrice) || (perOpening && asked.scalesPrice)) && surfaceValue > 0 ? surfaceValue : 1;
    const nice = (value: number) => (value >= 200 ? Math.round(value / 10) * 10 : Math.round(value));
    const low = nice(parsed.low * factor);
    const high = nice(parsed.high * factor);
    const perSquareLabel = perSquare && factor === 1;
    const perOpeningLabel = perOpening && factor === 1;
    if (!pricesAreHt) {
      return {
        ht: `${low.toLocaleString("fr-FR")} € – ${high.toLocaleString("fr-FR")} €${perSquareLabel ? " / m²" : perOpeningLabel ? " / ouverture" : ""}`,
        ttc: perSquareLabel ? "Prix au mètre carré observé en 2018, avant actualisation par l'indice IPEA." : perOpeningLabel ? "Prix pour une ouverture, observé en 2018, avant actualisation par l'indice IPEA." : "Montant observé en 2018, avant actualisation par l'indice IPEA.",
      };
    }
    const ranged = asRange(low, high);
    if (!perSquareLabel) return ranged;
    return { ht: `${ranged.ht} / m²`, ttc: "Prix au mètre carré, hors taxe." };
  }, [estimate, band, surface, vatRate, pricesAreHt, asked.countsForPrice, asked.scalesPrice]);

  const loadEstimate = async (surfaceOverride?: string) => {
    const token = ++estimateToken.current;
    const askedWork = workType;
    const measured = surfaceOverride !== undefined ? surfaceOverride : surface;
    setLoading(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          workType: askedWork,
          surface: ((asked.countsForPrice && asked.measure?.unit === "m2") || asked.scalesPrice) && measured ? parseInt(measured, 10) : undefined,
          budget,
          trade: tradeLabel.toLowerCase(),
          city: location || cityLabel,
        }),
      });
      const data = await res.json().catch(() => null);
      if (token !== estimateToken.current) return;
      if (res.ok && data && data.forWork === askedWork) {
        setEstimate(data);
        const unitPrice = Boolean(band?.range.match(/\/\s*(m²|ouverture|fenêtre|porte)/)) || (data.pricedAs === "observation" && Boolean(data.perUnit));
        if (!budgetTouched.current && !unitPrice && data.rangeLow && data.rangeHigh) {
          setBudget(budgetForAmount(data.rangeLow, data.rangeHigh));
        }
      }
    } finally {
      if (token === estimateToken.current) setLoading(false);
    }
  };

  const needsMeasure = (asked.countsForPrice && asked.measure?.unit === "m2") || Boolean(asked.scalesPrice);

  useEffect(() => {
    if (!needsMeasure) return;
    const value = parseInt(surface, 10);
    if (!value) return;
    const handle = setTimeout(() => {
      void loadEstimate();
    }, 400);
    return () => clearTimeout(handle);
  }, [surface, workType, needsMeasure]);

  const describeWork = () => {
    setDescribing(true);
    setDescribeNote("");
    void (async () => {
      try {
        const res = await fetch("/api/describe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trade: tradeLabel,
            workType,
            detail: [detailChoice, accessChoice].filter(Boolean).join(". "),
            measureLabel: asked.measure?.label,
            measureValue: surface,
            measureUnit: asked.measure?.unit,
            roomsLabel: asked.roomsLabel,
            rooms: numberOfRooms,
            notes: description,
            city: location || cityLabel,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "La description n'a pas pu être rédigée.");
        setDescription(data.description || "");
        setDescribeNote(data.source === "ia"
          ? "Rédigé par l'IA à partir de vos réponses. Vous pouvez corriger."
          : "Rédigé à partir de vos réponses, sans rien ajouter. Vous pouvez corriger.");
      } catch (error) {
        setDescribeNote(error instanceof Error ? error.message : "La description n'a pas pu être rédigée.");
      } finally {
        setDescribing(false);
      }
    })();
  };

  const goNext = () => {
    if (asked.countsForPrice && asked.measure?.unit === "m2" && !(parseInt(surface, 10) > 0)) setEstimate(null);
    else void loadEstimate();
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void (async () => {
      setSubmitError(null);
      setSubmitSuccess(null);
      if (firstName.trim().length < 2 || lastName.trim().length < 2) {
        setSubmitError("Indiquez votre prénom et votre nom.");
        return;
      }
      if (!/^\d{5}$/.test(postalCode)) {
        setSubmitError("Le code postal doit comporter 5 chiffres.");
        return;
      }
      if (!isEmail(email)) {
        setSubmitError("Indiquez une adresse e-mail valide.");
        return;
      }
      if (!normalizeFrPhone(phone)) {
        setSubmitError("Indiquez un numéro de téléphone français à 10 chiffres.");
        return;
      }
      if (!rgpdConsent) {
        setSubmitError("Cochez le consentement pour envoyer la demande.");
        return;
      }
      setSubmitting(true);
      try {
        const details = [
          `Type : ${workType}`,
          detailChoice ? `Précision : ${detailChoice}` : "",
          accessChoice ? `Accès : ${accessChoice}` : "",
          surface && asked.measure ? `${asked.measure.label} : ${surface}` : "",
          numberOfRooms && asked.roomsLabel ? `${asked.roomsLabel} : ${numberOfRooms}` : "",
          `Délai : ${when}`,
          publishedView ? "" : `TVA retenue : ${vatRate} %`,
          description.trim(),
          billText(bill),
        ].filter(Boolean).join("\n");
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: details,
            workType,
            surface: ((asked.countsForPrice && asked.measure?.unit === "m2") || asked.scalesPrice) && surface ? parseInt(surface, 10) : undefined,
            budget,
            trade: tradeLabel.toLowerCase(),
            city: location || cityLabel,
            firstName,
            lastName,
            email,
            phone,
            postalCode,
            street,
            rgpdConsent: true,
            website: honeypot,
            estimateMin: estimate?.rangeLow,
            estimateMax: estimate?.rangeHigh,
            questionnaire: {
              workType,
              detailChoice,
              accessChoice,
              surface,
              numberOfRooms,
              when,
              budget,
              description: description.trim(),
            },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "La demande n'a pas pu être enregistrée.");
        setTrackingNumber(data.trackingNumber || null);
        setSubmitSuccess(
          data.hasProfessional
            ? "Votre demande est enregistrée. Un professionnel sélectionné pourra vous recontacter. Votre téléphone n'est pas diffusé au hasard."
            : "Demande bien enregistrée : nous sélectionnons un professionnel disponible dans votre secteur.",
        );
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : "Envoi impossible pour le moment.");
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const canContinue =
    (step === 0 && Boolean(workType)) ||
    step === 1 ||
    (step === 2 && (location.trim().length > 0 || Boolean(cityLabel)) && /^\d{5}$/.test(postalCode));
  const observationView = estimate?.pricedAs === "observation";
  const waitingObservation = Boolean(estimate && !estimate.rangeLow && estimate.observationNeeded);
  const publishedView = !observationView && !waitingObservation && (estimate?.pricedAs === "published" || (!estimate && !pricesAreHt));
  const measureText = surface && asked.measure ? `${asked.measure.label.replace(/ \(.*\)$/, "")} : ${surface}${asked.measure.unit === "m2" ? " m²" : ""}` : "";

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <p className="quote-picked">
        <strong>{tradeLabel}</strong>
        <span>{location || cityLabel || "Ville à préciser"}</span>
        <span>{workType}</span>
      </p>
      <div className="wizard-top">
        <ol className="wizard-steps">
          {STEPS.map((label, index) => (
            <li key={label} className={index === step ? "is-current" : index < step ? "is-done" : ""}>
              <span>{index + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <div className="live-range">
          <span>{observationView ? "Observation EvalTravaux" : waitingObservation ? "Observation EvalTravaux" : publishedView ? (estimate ? "Fourchette publiée, actualisée" : "Fourchette publiée") : "Fourchette hors taxe"}</span>
          <strong>{waitingObservation ? "Non chiffré" : live.ht}</strong>
          <span>
            {observationView
              ? `${live.ttc} ${workType}.`
              : waitingObservation
                ? `${estimate?.observationCount ?? 0} devis sur ${estimate?.observationNeeded} pour ${estimate?.period}. ${workType}.`
                : publishedView
                  ? `${live.ttc ? `${live.ttc.replace(/\.$/, "")}. ` : ""}${workType}.`
                  : `TVA ${vatRate} % · ${(live.ttc || "TTC selon le taux").replace(/\.$/, "")}. ${workType}.`}
          </span>
        </div>
        {publishedView ? null : <div className="vat-switch">
          <button type="button" className={vatRate === 10 ? "is-selected" : ""} onClick={() => setVatChoice(10)}>
            TVA 10 % · logement de plus de 2 ans
          </button>
          <button type="button" className={vatRate === 20 ? "is-selected" : ""} onClick={() => setVatChoice(20)}>
            TVA 20 % · logement de moins de 2 ans
          </button>
        </div>}
      </div>

      {step === 0 && (
        <fieldset className="choice-grid">
          <legend>Quel est le chantier ?</legend>
          {workTypes.map((type, index) => {
            const price = prices.find((item) => item.label === type) ?? prices[index];
            const observed = type === workType && estimate?.pricedAs === "observation" && estimate.rangeLow && estimate.rangeHigh
              ? `${estimate.rangeLow.toLocaleString("fr-FR")} € – ${estimate.rangeHigh.toLocaleString("fr-FR")} € HT${estimate.perUnit ? ` / ${estimate.perUnit}` : ""}`
              : null;
            const published = price?.range.includes("€")
              ? `${price.range}${pricesAreHt && !price.range.includes("HT") ? " HT" : ""}`
              : null;
            const amount = observed ?? published;
            return (
            <button
              key={type}
              type="button"
              className={type === workType ? "choice is-selected" : "choice"}
              onClick={() => setWorkType(type)}
            >
              <strong>{type}</strong>
              {amount ? <span>{amount}</span> : null}
            </button>
            );
          })}
        </fieldset>
      )}

      {step === 1 && (
        <div className="quote-grid">
          {asked.choices && (
            <fieldset className="choice-grid span-2">
              <legend>{asked.choices.legend}</legend>
              {asked.choices.options.map((option) => (
                <button key={option} type="button" className={option === detailChoice ? "choice is-selected" : "choice"} onClick={() => setDetailChoice(option)}>
                  <strong>{option}</strong>
                </button>
              ))}
            </fieldset>
          )}
          {asked.access && (
            <fieldset className="choice-grid span-2">
              <legend>{asked.access.legend}</legend>
              {asked.access.options.map((option) => (
                <button key={option} type="button" className={option === accessChoice ? "choice is-selected" : "choice"} onClick={() => setAccessChoice(option)}>
                  <strong>{option}</strong>
                </button>
              ))}
            </fieldset>
          )}
          {asked.measure && (
            <label className={asked.roomsLabel ? "" : "span-2"}>
              {asked.measure.label}
              <input inputMode={asked.measure.unit === "length" ? "decimal" : "numeric"} placeholder={asked.measure.placeholder} value={surface} onChange={(event) => setSurface(event.target.value)} />
              <span>{asked.measure.hint}</span>
            </label>
          )}
          {asked.roomsLabel && (
            <label>
              {asked.roomsLabel}
              <input inputMode="numeric" placeholder="3" value={numberOfRooms} onChange={(event) => setNumberOfRooms(event.target.value)} />
              <span>{asked.roomsHint}</span>
            </label>
          )}
          <label className="span-2">
            {asked.textLabel}
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder={asked.textHint} />
          </label>
          <div className="span-2 describe-row">
            <button className="quote-secondary" type="button" onClick={describeWork} disabled={describing || !workType}>
              {describing ? "Rédaction…" : "Rédiger la description"}
            </button>
            {describeNote && <p>{describeNote}</p>}
          </div>
          <WorkBill lines={bill} />
        </div>
      )}

      {step === 2 && (
        <div className="quote-grid">
          <label>
            Ville ou commune
            <input required={!cityLabel} value={location} placeholder={cityLabel || "Lyon"} onChange={(event) => setLocation(event.target.value)} />
          </label>
          <label>
            Code postal
            <input inputMode="numeric" required maxLength={5} value={postalCode} placeholder="75011" onChange={(event) => setPostalCode(event.target.value.replace(/\D/g, "").slice(0, 5))} />
            <span>Les 5 chiffres, pour trouver un artisan du secteur.</span>
          </label>
          <label className="span-2">
            Adresse du chantier, facultative
            <input value={street} placeholder="12 rue des Martyrs" maxLength={160} onChange={(event) => setStreet(event.target.value)} />
            <span>Numéro et rue. Ils ne sont transmis qu&apos;à un professionnel sélectionné.</span>
          </label>
          <label>
            Budget visé
            <select value={budget} onChange={(event) => { budgetTouched.current = true; setBudget(event.target.value); }}>
              {BUDGETS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <fieldset className="choice-grid span-2">
            <legend>Quand ?</legend>
            {WHEN.map((item) => (
              <button key={item} type="button" className={item === when ? "choice is-selected" : "choice"} onClick={() => setWhen(item)}>
                <strong>{item}</strong>
              </button>
            ))}
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div className="quote-grid">
          <label>
            Prénom
            <input required autoComplete="given-name" value={firstName} placeholder="Camille" onChange={(event) => setFirstName(event.target.value)} />
          </label>
          <label>
            Nom
            <input required autoComplete="family-name" value={lastName} placeholder="Martin" onChange={(event) => setLastName(event.target.value)} />
          </label>
          <label>
            E-mail
            <input type="email" required autoComplete="email" value={email} placeholder="vous@exemple.fr" onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Téléphone
            <input type="tel" required autoComplete="tel" value={phone} placeholder="06 12 34 56 78" onChange={(event) => setPhone(event.target.value)} />
            <span>C&apos;est par ce numéro que l&apos;artisan rappelle.</span>
          </label>
          <p className="span-2 quote-recap">
            {tradeLabel} · {workType}
            {detailChoice ? ` · ${detailChoice}` : ""}
            {accessChoice ? ` · ${accessChoice}` : ""}
            {" · "}
            {location || cityLabel || "ville à préciser"} {postalCode} · {when}
            {measureText ? ` · ${measureText}` : ""}
          </p>
          <p className="span-2">L&apos;estimation est gratuite, et les devis aussi. Le nom, le téléphone, l&apos;e-mail et la rue ne sont visibles que par un professionnel sélectionné.</p>
          <p className="span-2">
            En envoyant cette demande, vous acceptez que vos coordonnées soient transmises aux professionnels sélectionnés pour vous répondre. Détail :{" "}
            <a href="/politique-confidentialite">politique de confidentialité</a>.
          </p>
          <label className="span-2 consent-line">
            <input type="checkbox" checked={rgpdConsent} onChange={(event) => setRgpdConsent(event.target.checked)} />
            <span>J&apos;accepte que mes données soient traitées pour cette demande de devis.</span>
          </label>
          <label className="hp-field" aria-hidden="true">
            Site web
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
          </label>
          <WorkBill lines={bill} />
        </div>
      )}

      {estimate && step === 3 && (
        <div className="quote-estimate">
          <p>Détail indicatif</p>
          {estimate.rangeLow && estimate.rangeHigh ? (
            <ul>
              <li>
                <span>Bas de fourchette</span>
                <strong>{money(estimate.rangeLow)}{estimate.pricedAs === "published" ? "" : " HT"}</strong>
              </li>
              <li>
                <span>Haut de fourchette</span>
                <strong>{money(estimate.rangeHigh)}{estimate.pricedAs === "published" ? "" : " HT"}</strong>
              </li>
              {estimate.pricedAs !== "published" && (
                <li>
                  <span>TVA {vatRate} %</span>
                  <strong>
                    {money(Math.round(estimate.rangeLow * vatRate / 100))} – {money(Math.round(estimate.rangeHigh * vatRate / 100))}
                  </strong>
                </li>
              )}
            </ul>
          ) : estimate.lines.length > 0 ? (
            <ul>
              {estimate.lines.map((line) => (
                <li key={line.label}>
                  <span>{line.label}</span>
                  <strong>{money(line.amount)} HT</strong>
                </li>
              ))}
              <li>
                <span>TVA {vatRate} %</span>
                <strong>{money(Math.round(estimate.total * vatRate / 100))}</strong>
              </li>
            </ul>
          ) : null}
          {estimate.rangeLow && estimate.rangeHigh ? (
            <p className="quote-estimate-total">
              <span>{estimate.pricedAs === "observation" && estimate.perUnit ? "Prix unitaire HT" : estimate.pricedAs === "published" ? "Fourchette actualisée" : "Total TTC"}</span>
              <strong>
                {estimate.pricedAs === "observation" && estimate.perUnit
                  ? `${money(estimate.rangeLow)} – ${money(estimate.rangeHigh)} / ${estimate.perUnit}`
                  : estimate.pricedAs === "published"
                    ? `${money(estimate.rangeLow)} – ${money(estimate.rangeHigh)}`
                    : `${money(Math.round(estimate.rangeLow * (1 + vatRate / 100)))} – ${money(Math.round(estimate.rangeHigh * (1 + vatRate / 100)))}`}
              </strong>
            </p>
          ) : estimate.lines.length > 0 ? (
            <p className="quote-estimate-total">
              <span>Total TTC</span>
              <strong>{money(Math.round(estimate.total * (1 + vatRate / 100)))}</strong>
            </p>
          ) : null}
          {estimate.basis && <span>{estimate.basis}</span>}
          {estimate.sourceUrl && (
            <a className="quote-source" href={estimate.sourceUrl} target="_blank" rel="noreferrer">
              {estimate.sourceTitle || "Source du barème"}
            </a>
          )}
          {estimate.indexNote && (
            <a className="quote-source" href={estimate.indexNote} target="_blank" rel="noreferrer">
              Série INSEE IPEA
            </a>
          )}
        </div>
      )}

      {submitSuccess && (
        <div className="quote-success quote-confirm">
          <p>{submitSuccess}</p>
          {trackingNumber && (
            <p>
              Numéro de suivi : <strong>{trackingNumber}</strong>
            </p>
          )}
        </div>
      )}

      {submitError && <p className="quote-error">{submitError}</p>}

      {!submitSuccess && (
      <div className="quote-actions">
        {step > 0 && (
          <button className="quote-secondary" type="button" onClick={() => setStep((current) => current - 1)}>
            Retour
          </button>
        )}
        {step < 3 ? (
          <button className="home-btn" type="button" onClick={goNext} disabled={!canContinue}>
            Continuer
          </button>
        ) : (
          <button className="home-btn" type="submit" disabled={submitting || loading}>
            {submitting ? "Envoi…" : "Recevoir mes devis gratuits"}
          </button>
        )}
      </div>
      )}
    </form>
  );
}

function euroRange(low: number, high: number) {
  const format = (amount: number) => amount.toLocaleString("fr-FR");
  return low === high ? `${format(low)} €` : `${format(low)} – ${format(high)} €`;
}

function WorkBill({ lines }: { lines: BillLine[] }) {
  const totals = billTotals(lines);
  const sdes = lines.some((line) => line.source === "sdes");
  const ademe = lines.some((line) => line.source === "ademe");
  return (
    <section className="bill span-2">
      <h2>Chiffrage détaillé</h2>
      <p>
        {sdes
          ? "Le montant officiel est le coût observé pour le geste entier, maisons, travaux 2022-2023. Ce n'est pas un prix au mètre carré. La ligne de détail ne s'ajoute pas."
          : ademe
            ? "Le prix officiel est celui observé par l'ADEME en 2018, hors taxe et hors travaux induits. Le bandeau du haut l'actualise avec l'indice IPEA. Les autres lignes n'ont pas de prix officiel : elles restent à chiffrer et ne sont pas additionnées."
            : "Aucune source officielle ne publie de prix pour ces postes. Le bordereau fixe les quantités. L'artisan chiffre chaque ligne."}
      </p>
      <div className="bill-scroll">
        <table className="bill-table">
          <thead>
            <tr>
              <th>Poste</th>
              <th>Quantité</th>
              <th>Prix observé</th>
              <th>Montant</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={`${line.label}-${index}`}>
                <td>{line.label}</td>
                <td>{line.quantity === null ? "—" : `${line.quantity.toLocaleString("fr-FR")} ${line.unit}`}</td>
                <td>
                  {line.unitLow === null || line.unitHigh === null
                    ? "—"
                    : `${euroRange(line.unitLow, line.unitHigh)}${line.source === "sdes" ? "" : line.unit === "ens." ? " HT" : ` HT / ${line.unit}`}`}
                </td>
                <td className={line.low === null && !line.included ? "bill-open" : ""}>
                  {line.low === null || line.high === null
                    ? (line.included ? "Inclus, non détaillé" : line.unitLow === null ? "À chiffrer" : "Quantité manquante")
                    : `${euroRange(line.low, line.high)}${line.source === "sdes" ? "" : " HT"}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="bill-total">
        {totals.priced === 0
          ? `${totals.open} poste${totals.open > 1 ? "s" : ""} à chiffrer.`
          : `Total des postes officiels : ${euroRange(totals.low, totals.high)}${sdes ? "" : " HT"}${totals.open > 0 ? `. ${totals.open} poste${totals.open > 1 ? "s" : ""} à chiffrer, non additionné${totals.open > 1 ? "s" : ""}.` : "."}`}
      </p>
    </section>
  );
}
