export type IndexedEstimate = {
  lines: { label: string; amount: number }[];
  total: number;
  rangeLow: number;
  rangeHigh: number;
  basis: string;
  sourceUrl: string;
  sourceTitle: string;
  indexNote: string;
  pricedAs: "ht" | "published";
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

const OOTRAVAUX = {
  url: "https://www.ootravaux.fr/construction-renovation/type-construction/prix-renovation-maison-m2.html",
  title: "Prix de rénovation d'une maison au m², Ootravaux, mis à jour le 15 avril 2026",
  when: "15 avril 2026",
  baseLabel: "février 2026",
};

const MAISON = {
  url: "https://www.maison.fr/activite/electricien/edito/renovation-electrique/prix",
  title: "Prix de rénovation de l'électricité, maison.fr, 7 novembre 2023",
};

/** Dernier index publié à la date de chaque page de prix, puis valeur de septembre 2026 en secours. */
const SERIES: Record<string, Series> = {
  bt47: { idbank: "001710979", code: "BT47", name: "électricité", base: { period: "2023-11", value: 125.2 }, lastKnown: { period: "2026-09", value: 136.4, published: "2026-11-15" } },
  bt38: { idbank: "001710972", code: "BT38", name: "plomberie sanitaire", base: { period: "2026-02", value: 143.7 }, lastKnown: { period: "2026-09", value: 149.1, published: "2026-11-15" } },
  bt40: { idbank: "001710973", code: "BT40", name: "chauffage central", base: { period: "2026-02", value: 131.8 }, lastKnown: { period: "2026-09", value: 134.3, published: "2026-11-15" } },
  bt41: { idbank: "001710974", code: "BT41", name: "ventilation", base: { period: "2026-02", value: 138.0 }, lastKnown: { period: "2026-09", value: 141.0, published: "2026-11-15" } },
  bt42: { idbank: "001710975", code: "BT42", name: "serrurerie", base: { period: "2026-02", value: 140.6 }, lastKnown: { period: "2026-09", value: 146.6, published: "2026-11-15" } },
  bt46: { idbank: "001710978", code: "BT46", name: "peinture et revêtements muraux", base: { period: "2026-02", value: 136.6 }, lastKnown: { period: "2026-09", value: 139.8, published: "2026-11-15" } },
  bt09: { idbank: "001710955", code: "BT09", name: "carrelage", base: { period: "2026-02", value: 132.6 }, lastKnown: { period: "2026-09", value: 134.9, published: "2026-11-15" } },
  bt08: { idbank: "001710954", code: "BT08", name: "plâtre", base: { period: "2026-02", value: 130.1 }, lastKnown: { period: "2026-09", value: 133.9, published: "2026-11-15" } },
  bt03: { idbank: "001710951", code: "BT03", name: "maçonnerie", base: { period: "2026-02", value: 136.7 }, lastKnown: { period: "2026-09", value: 140.3, published: "2026-11-15" } },
  bt02: { idbank: "001710950", code: "BT02", name: "terrassements", base: { period: "2026-02", value: 137.9 }, lastKnown: { period: "2026-09", value: 147.6, published: "2026-11-15" } },
  bt32: { idbank: "001710969", code: "BT32", name: "couverture en tuiles terre cuite", base: { period: "2026-02", value: 145.1 }, lastKnown: { period: "2026-09", value: 148.9, published: "2026-11-15" } },
  bt18: { idbank: "001710962", code: "BT18a", name: "menuiserie intérieure", base: { period: "2026-02", value: 138.7 }, lastKnown: { period: "2026-09", value: 142.3, published: "2026-11-15" } },
  bt19: { idbank: "001710963", code: "BT19b", name: "menuiserie extérieure", base: { period: "2026-02", value: 143.9 }, lastKnown: { period: "2026-09", value: 147.5, published: "2026-11-15" } },
  bt50: { idbank: "001710982", code: "BT50", name: "rénovation tous corps d'état", base: { period: "2026-02", value: 137.7 }, lastKnown: { period: "2026-09", value: 141.3, published: "2026-11-15" } },
  bt52: { idbank: "001710984", code: "BT52", name: "imperméabilité de façades", base: { period: "2026-02", value: 140.5 }, lastKnown: { period: "2026-09", value: 149.3, published: "2026-11-15" } },
  bt01: { idbank: "001710986", code: "BT01", name: "tous corps d'état", base: { period: "2026-02", value: 135.1 }, lastKnown: { period: "2026-09", value: 139.1, published: "2026-11-15" } },
};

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

function emptyResult(basis: string, series: Series, sourceUrl: string, sourceTitle: string): IndexedEstimate {
  return {
    lines: [],
    total: 0,
    rangeLow: 0,
    rangeHigh: 0,
    basis,
    sourceUrl,
    sourceTitle,
    indexNote: SERIES_PAGE(series.idbank),
    pricedAs: "published",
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
  };
}

async function electricEstimate(work: string, surface: number, given: boolean): Promise<IndexedEstimate> {
  const series = SERIES.bt47;
  const surfaceNote = given ? `${surface} m² au sol` : "surface non indiquée, hypothèse de 70 m² au sol";
  if (work.includes("dépannage") || work.includes("depannage")) {
    return emptyResult(
      "La page citée ne publie pas de forfait de dépannage. Aucun prix n'est donc calculé pour ce poste.",
      series,
      MAISON.url,
      MAISON.title,
    );
  }
  let low0: number;
  let high0: number;
  let what: string;
  if (work.includes("tableau")) {
    low0 = 800;
    high0 = 2000;
    what = `Remplacement d'un tableau par un modèle neuf : 800 à 2 000 € HT, forfait publié. ${surfaceNote}.`;
  } else {
    low0 = 120 * surface;
    high0 = 150 * surface;
    what = work.includes("nouvelle installation")
      ? `La page citée ne distingue pas l'installation neuve. On reprend sa rénovation complète sans chauffage : 120 à 150 € HT/m². ${surfaceNote}.`
      : `Rénovation électrique complète sans chauffage : 120 à 150 € HT/m². ${surfaceNote}.`;
  }
  return priceRange({
    series,
    low0,
    high0,
    what: `Prix du 7 novembre 2023. ${what}`,
    sourceUrl: MAISON.url,
    sourceTitle: MAISON.title,
    pricedAs: "ht",
    formula: "Formule : prix du jour = prix cité × BT47 du jour / BT47 de novembre 2023.",
  });
}

type Job = {
  trade: string;
  work?: string;
  series: Series;
  low?: number;
  high?: number;
  unit?: "m2" | "flat";
  what: string;
};

const PUBLISHED_FORMULA = "Formule : prix du jour = prix cité × index du jour / index de février 2026. La page donne des montants fournitures et pose comprises, sans préciser HT ou TTC : la TVA n'est pas ajoutée une seconde fois.";

function jobs(surface: number, given: boolean): Job[] {
  const area = given ? `${surface} m² indiqués` : "surface non indiquée, hypothèse de 70 m²";
  return [
    { trade: "plombier", work: "dépannage", series: SERIES.bt38, what: "La page du 15 avril 2026 ne publie pas de forfait de dépannage plomberie. Aucun montant n'est calculé." },
    { trade: "plombier", work: "salle", series: SERIES.bt38, low: 850, high: 6500, unit: "flat", what: "Rénovation de la salle de bain : 850 à 6 500 €, fournitures et pose, forfait publié." },
    { trade: "plombier", series: SERIES.bt38, low: 490, high: 2900, unit: "flat", what: "Intervention sur les réseaux d'eau froide et d'eau chaude : 490 à 2 900 €, forfait publié." },
    { trade: "rénovation", work: "rafra", series: SERIES.bt50, low: 150 * surface, high: 520 * surface, unit: "flat", what: `Rénovation légère : 150 à 520 €/m². ${area}.` },
    { trade: "rénovation", work: "partielle", series: SERIES.bt50, low: 250 * surface, high: 950 * surface, unit: "flat", what: `Rénovation intermédiaire : 250 à 950 €/m², tableau récapitulatif de la page. ${area}.` },
    { trade: "rénovation", series: SERIES.bt50, low: 950 * surface, high: 1500 * surface, unit: "flat", what: `Rénovation lourde : à partir de 950 €/m² dans le tableau, et jusqu'à 150 000 € pour 100 m² dans la FAQ, soit 1 500 €/m². ${area}.` },
    { trade: "peintre", series: SERIES.bt46, low: 15 * surface, high: 48 * surface, unit: "flat", what: `Peinture des murs, cloisons et plafonds : 15 à 48 €/m². La page ne distingue pas la pièce, l'appartement et la maison. ${area}.` },
    { trade: "plâtrier", series: SERIES.bt08, low: 10 * surface, high: 20 * surface, unit: "flat", what: `Reprise des fissures et trous, enduit de rebouchage : 10 à 20 €/m². ${area}.` },
    { trade: "platrier", series: SERIES.bt08, low: 10 * surface, high: 20 * surface, unit: "flat", what: `Reprise des fissures et trous, enduit de rebouchage : 10 à 20 €/m². ${area}.` },
    { trade: "plaquiste", work: "doublage", series: SERIES.bt08, low: 40 * surface, high: 100 * surface, unit: "flat", what: `Isolation des murs par l'intérieur : 40 à 100 €/m². ${area}.` },
    { trade: "plaquiste", series: SERIES.bt08, what: "La page du 15 avril 2026 ne publie pas de prix de cloison ni de faux plafond. Aucun montant n'est calculé." },
    { trade: "carreleur", series: SERIES.bt09, low: 35 * surface, high: 240 * surface, unit: "flat", what: `Pose d'un carrelage, faïence comprise : 35 à 240 €/m², fournitures et pose. ${area}.` },
    { trade: "menuisier", work: "fenêtre", series: SERIES.bt19, low: 250 * (given ? surface : 1), high: 650 * (given ? surface : 1), unit: "flat", what: given ? `Remplacement de ${surface} fenêtre${surface > 1 ? "s" : ""} : 250 à 650 € par fenêtre.` : "Remplacement des fenêtres : 250 à 650 € par fenêtre. Nombre non indiqué, la fourchette vaut pour une fenêtre." },
    { trade: "menuisier", series: SERIES.bt18, what: "La page du 15 avril 2026 ne publie pas de prix de porte ni d'agencement. Aucun montant n'est calculé." },
    { trade: "chauffagiste", work: "pompe", series: SERIES.bt40, low: 6000, high: 16000, unit: "flat", what: "Pose d'une pompe à chaleur : 6 000 à 16 000 €, forfait publié." },
    { trade: "chauffagiste", work: "chaudière", series: SERIES.bt40, low: 2000, high: 10000, unit: "flat", what: "Installation d'une chaudière au gaz : 2 000 à 10 000 €, forfait publié." },
    { trade: "chauffagiste", series: SERIES.bt40, what: "La page du 15 avril 2026 ne publie pas de forfait d'entretien ou de dépannage chauffage. Aucun montant n'est calculé." },
    { trade: "maçon", work: "dalle", series: SERIES.bt03, low: 20 * surface, high: 38 * surface, unit: "flat", what: `Pose d'une chape de béton : 20 à 38 €/m². ${area}.` },
    { trade: "maçon", series: SERIES.bt03, what: "La page du 15 avril 2026 ne publie pas de prix d'ouverture de mur ni de reprise localisée. Aucun montant n'est calculé." },
    { trade: "macon", work: "dalle", series: SERIES.bt03, low: 20 * surface, high: 38 * surface, unit: "flat", what: `Pose d'une chape de béton : 20 à 38 €/m². ${area}.` },
    { trade: "macon", series: SERIES.bt03, what: "La page du 15 avril 2026 ne publie pas de prix d'ouverture de mur ni de reprise localisée. Aucun montant n'est calculé." },
    { trade: "couvreur", series: SERIES.bt32, what: "La page du 15 avril 2026 cite la réfection de toiture sans publier de prix au m². L'index affiché est celui des tuiles en terre cuite. Aucun montant n'est calculé." },
    { trade: "serrurier", series: SERIES.bt42, what: "La page du 15 avril 2026 ne publie pas de prix de serrurerie. Aucun montant n'est calculé." },
    { trade: "terrassier", series: SERIES.bt02, what: "La page du 15 avril 2026 ne publie pas de prix de terrassement. Aucun montant n'est calculé." },
    { trade: "paysagiste", series: SERIES.bt02, what: "Il n'existe pas d'index BT paysagiste. La page du 15 avril 2026 ne publie pas de prix de jardin. Aucun montant n'est calculé." },
    { trade: "architecte", series: SERIES.bt01, what: "La page du 15 avril 2026 rappelle quand un architecte est obligatoire, sans publier de barème d'honoraires. Aucun montant n'est calculé." },
    { trade: "ravalement", series: SERIES.bt52, low: 40 * surface, high: 110 * surface, unit: "flat", what: `Ravalement de façade : 40 à 110 €/m². ${area}.` },
    { trade: "ventilation", work: "entretien", series: SERIES.bt41, what: "La page du 15 avril 2026 ne publie pas d'entretien de VMC. Aucun montant n'est calculé." },
    { trade: "ventilation", series: SERIES.bt41, low: 4500, high: 15000, unit: "flat", what: "Pose d'une VMC double flux : 4 500 à 15 000 €. La page ne publie pas le remplacement d'une VMC simple à part." },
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
  const surface = given ? input.surface! : 70;

  if (trade.includes("lectricien")) return electricEstimate(work, surface, given);

  const job = jobs(surface, given).find((item) => trade.includes(item.trade) && (!item.work || work.includes(item.work)));
  if (!job) {
    return emptyResult(
      "Aucun barème daté n'est enregistré pour ce métier. Aucun montant n'est calculé.",
      SERIES.bt01,
      OOTRAVAUX.url,
      OOTRAVAUX.title,
    );
  }
  if (job.low === undefined || job.high === undefined) {
    const { observation, fresh } = await latest(job.series);
    return {
      ...emptyResult(`${job.what} ${indexSentence(job.series, observation, fresh)}`, job.series, OOTRAVAUX.url, OOTRAVAUX.title),
    };
  }
  return priceRange({
    series: job.series,
    low0: job.low,
    high0: job.high,
    what: `Prix du ${OOTRAVAUX.when}. ${job.what}`,
    sourceUrl: OOTRAVAUX.url,
    sourceTitle: OOTRAVAUX.title,
    pricedAs: "published",
    formula: PUBLISHED_FORMULA,
  });
}

export async function indexedElectricEstimate(input: { workType?: string; surface?: number }): Promise<IndexedEstimate> {
  return indexedEstimate({ ...input, trade: "électricien" });
}
