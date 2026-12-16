import { observationStatus } from "./priceObservatory";

export type IndexedEstimate = {
  lines: { label: string; amount: number }[];
  total: number;
  rangeLow: number;
  rangeHigh: number;
  basis: string;
  sourceUrl: string;
  sourceTitle: string;
  indexNote: string;
  pricedAs: "ht" | "published" | "observation";
  forWork: string;
  perUnit?: string;
  sampleSize?: number;
  period?: string;
  observationCount?: number;
  observationNeeded?: number;
};

type Observation = { period: string; value: number; published: string };

type Series = {
  idbank: string;
  code: string;
  name: string;
  base: { period: string; value: number };
  lastKnown: Observation;
};

const SERIES_PAGE = (idbank: string) => `https://www.insee.fr/fr/statistiques/serie/${idbank}`;

const ADEME = {
  url: "https://www.ademe.fr/presse/communique-national/renovationenergetique-trois-etudes-pour-mieux-comprendre-les-comportements-lies-a-la-renovation-energetique/",
  title: "ADEME, Rénovation énergétique des logements : étude des prix, 2018",
};

const SDES = {
  url: "https://www.statistiques.developpement-durable.gouv.fr/infographies/9938",
  title: "SDES, enquête Trelo, infographie publiée le 8 décembre 2026, travaux 2022-2023",
};

/** IPEA résidentiel, base 2021. L'étude ADEME est redressée sur le 2e trimestre 2018. */
const IPEA: Series = {
  idbank: "011779962",
  code: "IPEA",
  name: "entretien-amélioration des bâtiments résidentiels",
  base: { period: "2018-Q2", value: 93.7 },
  lastKnown: { period: "2026-Q3", value: 121.4, published: "2026-11-26" },
};

const NO_OFFICIAL = "L'ADEME, le SDES et l'Insee ne publient pas de prix pour ce poste. L'Insee ne publie qu'un indice, pas un montant. Aucun prix n'est donc calculé.";
const IPEA_FORMULA = "Formule : prix du jour = prix observé en 2018 × IPEA du jour / IPEA du 2e trimestre 2018 (93,7, base 2021).";

const cache = new Map<string, { at: number; observation: Observation }>();

function round10(amount: number): number {
  return Math.round(amount / 10) * 10;
}

async function latest(series: Series): Promise<{ observation: Observation; fresh: boolean }> {
  const hit = cache.get(series.idbank);
  if (hit && Date.now() - hit.at < 24 * 60 * 60 * 1000) return { observation: hit.observation, fresh: true };
  try {
    const response = await fetch(
      `https://api.insee.fr/series/BDM/V1/data/SERIES_BDM/${series.idbank}?lastNObservations=1`,
      { next: { revalidate: 86400 } },
    );
    if (!response.ok) throw new Error("INSEE indisponible");
    const xml = await response.text();
    const period = xml.match(/TIME_PERIOD="([^"]+)"/)?.[1];
    const value = xml.match(/OBS_VALUE="([^"]+)"/)?.[1];
    const published = xml.match(/DATE_JO="([^"]+)"/)?.[1];
    if (!period || !value) throw new Error("Réponse INSEE illisible");
    const observation = { period, value: Number(value), published: published ?? "" };
    cache.set(series.idbank, { at: Date.now(), observation });
    return { observation, fresh: true };
  } catch {
    return { observation: series.lastKnown, fresh: false };
  }
}

function indexSentence(series: Series, observation: Observation, fresh: boolean): string {
  const coefficient = observation.value / series.base.value;
  return `Index INSEE ${series.code} ${series.name} : ${observation.value} en ${observation.period} (paru le ${observation.published || "date Insee"}), base ${series.base.value} en ${series.base.period}. Coefficient ${coefficient.toFixed(3)}.${fresh ? "" : " Dernière valeur enregistrée : l'appel Insee a échoué."}`;
}

function emptyResult(basis: string, forWork = ""): IndexedEstimate {
  return {
    lines: [],
    total: 0,
    rangeLow: 0,
    rangeHigh: 0,
    basis,
    sourceUrl: "",
    sourceTitle: "",
    indexNote: "",
    pricedAs: "published",
    forWork,
  };
}

async function priceRange(input: {
  series: Series;
  low0: number;
  high0: number;
  what: string;
  sourceUrl: string;
  sourceTitle: string;
  pricedAs: "ht" | "published";
  formula: string;
  forWork: string;
}): Promise<IndexedEstimate> {
  const { observation, fresh } = await latest(input.series);
  const coefficient = observation.value / input.series.base.value;
  const rangeLow = round10(input.low0 * coefficient);
  const rangeHigh = round10(input.high0 * coefficient);
  const indexNote = indexSentence(input.series, observation, fresh);
  return {
    lines: [
      { label: "Bas de la fourchette citée, actualisé", amount: rangeLow },
      { label: "Haut de la fourchette citée, actualisé", amount: rangeHigh },
    ],
    total: round10((rangeLow + rangeHigh) / 2),
    rangeLow,
    rangeHigh,
    basis: `${input.what} ${indexNote} ${input.formula}`,
    sourceUrl: input.sourceUrl,
    sourceTitle: input.sourceTitle,
    indexNote: SERIES_PAGE(input.series.idbank),
    pricedAs: input.pricedAs,
    forWork: input.forWork,
  };
}

type Observed = {
  trade: string;
  work?: string;
  low?: number;
  high?: number;
  per?: "m2" | "count";
  indexed?: boolean;
  source?: "ademe" | "sdes";
  what: string;
};

function observed(surface: number, given: boolean): Observed[] {
  const qty = (unit: string) => (given ? `${surface} ${unit} indiqués` : `quantité non indiquée, fourchette pour 1 ${unit}`);
  const band = (low: number, high: number, median: number, unit: string, n?: number) =>
    `la moitié des chantiers se situe entre ${low} et ${high} € HT${unit} (médiane ${median} €${n ? `, ${n} opérations` : ""}). Hors travaux induits.`;
  return [
    { trade: "plombier", work: "thermodynamique", low: 2549, high: 3497, indexed: true, source: "ademe", what: `Chauffe-eau thermodynamique : ${band(2549, 3497, 2874, "", 66)}` },
    { trade: "plombier", work: "solaire combiné", low: 12683, high: 19766, indexed: true, source: "ademe", what: `Système solaire combiné : ${band(12683, 19766, 16884, "", 38)}` },
    { trade: "plombier", work: "solaire", low: 6069, high: 8310, indexed: true, source: "ademe", what: `Chauffe-eau solaire individuel : ${band(6069, 8310, 7142, "", 260)}` },
    { trade: "plombier", what: NO_OFFICIAL },
    { trade: "plaquiste", work: "comble", low: 26 * (given ? surface : 1), high: 57 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Combles perdus : ${band(26, 57, 40, "/m²")}. ${qty("m²")}.` },
    { trade: "plaquiste", work: "rampant", low: 48 * (given ? surface : 1), high: 89 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Rampants : ${band(48, 89, 65, "/m²")}. ${qty("m²")}.` },
    { trade: "plaquiste", work: "plancher", low: 40 * (given ? surface : 1), high: 60 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Plancher bas : ${band(40, 60, 49, "/m²")}. ${qty("m²")}.` },
    { trade: "plaquiste", work: "intérieur", low: 42 * (given ? surface : 1), high: 71 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Isolation des murs par l'intérieur : ${band(42, 71, 55, "/m²")}. ${qty("m²")}.` },
    { trade: "plaquiste", work: "interieur", low: 42 * (given ? surface : 1), high: 71 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Isolation des murs par l'intérieur : ${band(42, 71, 55, "/m²")}. ${qty("m²")}.` },
    { trade: "plaquiste", what: NO_OFFICIAL },
    { trade: "ravalement", work: "extérieur", low: 111 * (given ? surface : 1), high: 181 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Isolation par l'extérieur : ${band(111, 181, 148, "/m²")}. ${qty("m²")}.` },
    { trade: "ravalement", work: "exterieur", low: 111 * (given ? surface : 1), high: 181 * (given ? surface : 1), per: "m2", indexed: true, source: "ademe", what: `Isolation par l'extérieur : ${band(111, 181, 148, "/m²")}. ${qty("m²")}.` },
    { trade: "ravalement", what: NO_OFFICIAL },
    { trade: "chauffagiste", work: "entretien", what: NO_OFFICIAL },
    { trade: "chauffagiste", work: "dépannage", what: NO_OFFICIAL },
    { trade: "chauffagiste", work: "depannage", what: NO_OFFICIAL },
    { trade: "chauffagiste", work: "sol", what: NO_OFFICIAL },
    { trade: "chauffagiste", work: "air-air", low: 4699, high: 11283, indexed: true, source: "ademe", what: `Pompe à chaleur air-air : ${band(4699, 11283, 6629, "", 11)} L'échantillon est étroit.` },
    { trade: "chauffagiste", work: "air-eau", low: 9797, high: 14846, indexed: true, source: "ademe", what: `Pompe à chaleur air-eau : ${band(9797, 14846, 12668, "", 48)}` },
    { trade: "chauffagiste", work: "bois", low: 3772, high: 6677, indexed: true, source: "ademe", what: `Chaudière bois : ${band(3772, 6677, 5041, "", 421)}` },
    { trade: "chauffagiste", work: "gaz", low: 3880, high: 6822, indexed: true, source: "ademe", what: `Chaudière gaz : ${band(3880, 6822, 5286, "", 237)}` },
    { trade: "chauffagiste", work: "poêle", low: 3685, high: 5856, indexed: true, source: "ademe", what: `Poêle : ${band(3685, 5856, 4771, "", 355)}` },
    { trade: "chauffagiste", work: "poele", low: 3685, high: 5856, indexed: true, source: "ademe", what: `Poêle : ${band(3685, 5856, 4771, "", 355)}` },
    { trade: "chauffagiste", what: NO_OFFICIAL },
    { trade: "menuisier", work: "porte-fenêtre", low: 709 * (given ? surface : 1), high: 1519 * (given ? surface : 1), per: "count", indexed: true, source: "ademe", what: `Porte-fenêtre : ${band(709, 1519, 928, " par ouverture")}. ${qty("ouverture")}.` },
    { trade: "menuisier", work: "porte-fenetre", low: 709 * (given ? surface : 1), high: 1519 * (given ? surface : 1), per: "count", indexed: true, source: "ademe", what: `Porte-fenêtre : ${band(709, 1519, 928, " par ouverture")}. ${qty("ouverture")}.` },
    { trade: "menuisier", work: "fenêtre", low: 381 * (given ? surface : 1), high: 850 * (given ? surface : 1), per: "count", indexed: true, source: "ademe", what: `Fenêtre : ${band(381, 850, 563, " par ouverture")}. ${qty("ouverture")}.` },
    { trade: "menuisier", work: "fenetre", low: 381 * (given ? surface : 1), high: 850 * (given ? surface : 1), per: "count", indexed: true, source: "ademe", what: `Fenêtre : ${band(381, 850, 563, " par ouverture")}. ${qty("ouverture")}.` },
    { trade: "menuisier", work: "porte", low: 1438 * (given ? surface : 1), high: 2364 * (given ? surface : 1), per: "count", indexed: true, source: "ademe", what: `Porte : ${band(1438, 2364, 1961, " par ouverture")}. ${qty("ouverture")}.` },
    { trade: "menuisier", what: NO_OFFICIAL },
    { trade: "ventilation", work: "entretien", what: NO_OFFICIAL },
    { trade: "ventilation", work: "double", low: 3508, high: 5504, indexed: true, source: "ademe", what: `VMC double flux : ${band(3508, 5504, 4493, "", 19)}` },
    { trade: "ventilation", work: "hygro b", low: 870, high: 1426, indexed: true, source: "ademe", what: `VMC hygroréglable B : ${band(870, 1426, 1155, "", 144)}` },
    { trade: "ventilation", work: "hygro a", low: 803, high: 1280, indexed: true, source: "ademe", what: `VMC hygroréglable A : ${band(803, 1280, 999, "", 36)}` },
    { trade: "ventilation", work: "simple", low: 672, high: 1193, indexed: true, source: "ademe", what: `VMC simple flux : ${band(672, 1193, 876, "", 27)}` },
    { trade: "ventilation", what: NO_OFFICIAL },
    { trade: "rénovation", work: "murs", low: 9000, high: 9000, source: "sdes", what: "Isolation des murs : coût médian 9 000 € déclaré par les propriétaires de maisons, travaux 2022-2023. Ce n'est pas un prix au mètre carré." },
    { trade: "rénovation", work: "ouverture", low: 7000, high: 7000, source: "sdes", what: "Ouvertures : coût médian 7 000 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "chauffage", low: 5500, high: 5500, source: "sdes", what: "Chauffage : coût médian 5 500 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "climatisation", low: 4000, high: 4000, source: "sdes", what: "Climatisation : coût médian 4 000 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "toiture", low: 3750, high: 3750, source: "sdes", what: "Isolation de la toiture et des combles : coût médian 3 750 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "comble", low: 3750, high: 3750, source: "sdes", what: "Isolation de la toiture et des combles : coût médian 3 750 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "plancher", low: 2600, high: 2600, source: "sdes", what: "Isolation des planchers : coût médian 2 600 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "eau", low: 1600, high: 1600, source: "sdes", what: "Eau chaude sanitaire : coût médian 1 600 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "ventilation", low: 750, high: 750, source: "sdes", what: "Ventilation : coût médian 750 € déclaré par les propriétaires de maisons, travaux 2022-2023." },
    { trade: "rénovation", work: "ensemble", low: 11000, high: 11000, source: "sdes", what: "Travaux énergétiques d'une maison : coût moyen 11 000 € déclaré pour 2022-2023. Ce n'est pas une fourchette." },
    { trade: "renovation", work: "murs", low: 9000, high: 9000, source: "sdes", what: "Isolation des murs : coût médian 9 000 € déclaré par les propriétaires de maisons, travaux 2022-2023. Ce n'est pas un prix au mètre carré." },
    { trade: "renovation", what: NO_OFFICIAL },
  ];
}

export async function indexedEstimate(input: {
  trade?: string;
  workType?: string;
  surface?: number;
}): Promise<IndexedEstimate> {
  const trade = (input.trade ?? "").toLowerCase();
  const work = (input.workType ?? "").toLowerCase();
  const given = Boolean(input.surface && input.surface > 0);
  const surface = given ? input.surface! : 1;
  const item = observed(surface, given)
    .filter((entry) => trade.includes(entry.trade) && Boolean(entry.work) && work.includes(entry.work!))
    .sort((left, right) => (right.work?.length ?? 0) - (left.work?.length ?? 0))[0];
  const asked = input.workType ?? "";
  if (!item || item.low === undefined || item.high === undefined) {
    const status = await observationStatus(trade, asked);
    if (status.published) {
      const published = status.published;
      const perUnit = published.unit === "forfait" ? "" : published.unit;
      const place = perUnit ? `par ${perUnit}` : "pour le chantier";
      return {
        lines: [
          { label: "Quart bas", amount: published.low },
          { label: "Médiane", amount: published.median },
          { label: "Quart haut", amount: published.high },
        ],
        total: published.median,
        rangeLow: published.low,
        rangeHigh: published.high,
        basis: `Observation EvalTravaux, ${published.period} (${published.periodStart} au ${published.periodEnd}), ${published.count} devis d'artisans, hors taxe ${place}. Calculée le ${published.computedOn}. Ce n'est pas un prix officiel.`,
        sourceUrl: "",
        sourceTitle: "",
        indexNote: "",
        pricedAs: "observation",
        forWork: asked,
        perUnit,
        sampleSize: published.count,
        period: published.period,
        observationCount: published.count,
        observationNeeded: status.needed,
      };
    }
    const waiting = emptyResult(item?.what || NO_OFFICIAL, asked);
    if (status.unit) {
      waiting.basis = `${waiting.basis} Observation EvalTravaux, trimestre ${status.period} : ${status.count} devis d'artisans sur ${status.needed} requis. Aucun montant n'est affiché.`;
      waiting.observationCount = status.count;
      waiting.observationNeeded = status.needed;
      waiting.period = status.period;
      waiting.perUnit = status.unit === "forfait" ? "" : status.unit;
    }
    return waiting;
  }
  if (item.source === "sdes") {
    return {
      lines: [{ label: "Coût observé", amount: item.low }],
      total: item.low,
      rangeLow: item.low,
      rangeHigh: item.high,
      basis: item.what,
      sourceUrl: SDES.url,
      sourceTitle: SDES.title,
      indexNote: "",
      pricedAs: "published",
      forWork: asked,
    };
  }
  return priceRange({
    series: IPEA,
    low0: item.low,
    high0: item.high,
    what: `Étude ADEME 2018, prix hors taxe. ${item.what}`,
    sourceUrl: ADEME.url,
    sourceTitle: ADEME.title,
    pricedAs: "ht",
    formula: IPEA_FORMULA,
    forWork: asked,
  });
}

export async function indexedElectricEstimate(input: { workType?: string; surface?: number }): Promise<IndexedEstimate> {
  return indexedEstimate({ ...input, trade: "électricien" });
}

