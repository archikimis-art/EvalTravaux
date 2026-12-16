import { TRADES, type TradeProfile } from "../config/trades";

/** Nombre d'artisans distincts requis avant d'afficher une fourchette. */
export const MIN_OBSERVATIONS = 10;

export type ObservationUnit = "m²" | "ml" | "u" | "forfait";

export type ClosedQuarter = { key: string; start: string; end: string };

const UNIT_BY_WORK: Record<string, ObservationUnit> = {
  "plombier|Dépannage": "forfait",
  "plombier|Réseaux d'eau": "forfait",
  "plombier|Salle de bains": "forfait",
  "electricien|Dépannage": "forfait",
  "electricien|Tableau": "forfait",
  "electricien|Rénovation du logement": "forfait",
  "peintre|Murs et plafonds": "m²",
  "peintre|Papier peint": "m²",
  "peintre|Portes": "u",
  "macon|Mur ou cloison": "ml",
  "macon|Dalle ou extension": "m²",
  "macon|Chaînage, linteau ou pilier": "ml",
  "macon|Ouverture de mur": "ml",
  "macon|Démolition de mur": "ml",
  "macon|Reprise de mur": "ml",
  "macon|Chape de béton": "m²",
  "macon|Terrasse ou allée": "m²",
  "macon|Clôture ou muret": "ml",
  "macon|Enduit de façade": "m²",
  "macon|Humidité ou drainage": "ml",
  "couvreur|Recherche de fuite": "forfait",
  "couvreur|Réfection partielle": "m²",
  "couvreur|Toiture complète": "m²",
  "carreleur|Carrelage et faïence": "m²",
  "menuisier|Parquet": "m²",
  "menuisier|Agencement": "forfait",
  "chauffagiste|Entretien ou dépannage": "forfait",
  "chauffagiste|Chauffage au sol": "m²",
  "serrurier|Ouverture de porte": "u",
  "serrurier|Changement de cylindre": "u",
  "serrurier|Porte blindée": "u",
  "plaquiste|Cloison": "m²",
  "plaquiste|Faux plafond": "m²",
  "plâtrier|Enduit de rebouchage": "m²",
  "terrassier|Tranchée": "ml",
  "terrassier|Terrassement de plateforme": "m²",
  "terrassier|Évacuation de terre": "forfait",
  "paysagiste|Entretien": "forfait",
  "paysagiste|Création de massifs": "m²",
  "paysagiste|Aménagement complet": "forfait",
  "architecte|Esquisse": "forfait",
  "architecte|Permis de construire": "forfait",
  "architecte|Mission complète": "forfait",
  "ravalement|Ravalement de façade": "m²",
  "ravalement|Nettoyage": "m²",
  "ventilation|Entretien": "forfait",
};

const UNIT_PRICE_BOUNDS: Record<ObservationUnit, { min: number; max: number }> = {
  "m²": { min: 5, max: 2000 },
  ml: { min: 5, max: 3000 },
  u: { min: 20, max: 20000 },
  forfait: { min: 50, max: 500000 },
};

export function resolveTrade(input: string): TradeProfile | null {
  const value = input.trim().toLowerCase();
  if (!value) return null;
  return (
    TRADES.find((trade) => trade.slug === value || trade.label.toLowerCase() === value) ??
    TRADES.find((trade) => value.includes(trade.label.toLowerCase()) || value.includes(trade.slug)) ??
    null
  );
}

export function observationUnit(slug: string, work: string): ObservationUnit {
  return UNIT_BY_WORK[`${slug}|${work}`] ?? "forfait";
}

export function hasOfficialPrice(trade: TradeProfile, work: string): boolean {
  const band = trade.prices.find((item) => item.label.toLowerCase() === work.toLowerCase());
  return Boolean(band?.range.includes("€"));
}

export function canonicalWork(trade: TradeProfile, work: string): string | null {
  return trade.workTypes.find((item) => item.toLowerCase() === work.trim().toLowerCase()) ?? null;
}

export function normalizeDepartment(value: string): string | null {
  const raw = value.trim().toUpperCase();
  if (raw === "20") return null;
  if (/^(0[1-9]|[1-8]\d|9[0-5]|2A|2B|97[1-6])$/.test(raw)) return raw;
  return null;
}

export function quarterOf(isoDate: string): ClosedQuarter | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null;
  const quarter = Math.floor((month - 1) / 3) + 1;
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const endDay = new Date(Date.UTC(year, endMonth, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    key: `${year}-T${quarter}`,
    start: `${year}-${pad(startMonth)}-01`,
    end: `${year}-${pad(endMonth)}-${pad(endDay)}`,
  };
}

export function lastClosedQuarter(now = new Date()): ClosedQuarter {
  const year = now.getUTCFullYear();
  const quarter = Math.floor(now.getUTCMonth() / 3) + 1;
  const closedQuarter = quarter === 1 ? 4 : quarter - 1;
  const closedYear = quarter === 1 ? year - 1 : year;
  const startMonth = (closedQuarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const endDay = new Date(Date.UTC(closedYear, endMonth, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    key: `${closedYear}-T${closedQuarter}`,
    start: `${closedYear}-${pad(startMonth)}-01`,
    end: `${closedYear}-${pad(endMonth)}-${pad(endDay)}`,
  };
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function percentile(sorted: number[], ratio: number): number {
  if (sorted.length === 1) return sorted[0];
  const index = (sorted.length - 1) * ratio;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function round10(amount: number): number {
  return Math.round(amount / 10) * 10;
}

export type RangeDraft = {
  low: number;
  median: number;
  high: number;
  count: number;
  period: string;
  periodStart: string;
  periodEnd: string;
};

export function summarize(
  lines: { professionalId: string; unitPriceHt: number; quotedOn: string }[],
  now = new Date(),
): { draft: RangeDraft | null; count: number; period: ClosedQuarter } {
  const period = lastClosedQuarter(now);
  const latest = new Map<string, number>();
  for (const line of lines) {
    if (line.quotedOn < period.start || line.quotedOn > period.end) continue;
    if (!(line.unitPriceHt > 0) || !line.professionalId) continue;
    latest.set(line.professionalId, line.unitPriceHt);
  }
  const count = latest.size;
  if (count < MIN_OBSERVATIONS) return { draft: null, count, period };
  const values = [...latest.values()].sort((left, right) => left - right);
  let low = round10(percentile(values, 0.25));
  let median = round10(percentile(values, 0.5));
  let high = round10(percentile(values, 0.75));
  if (low > median) low = median;
  if (high < median) high = median;
  return {
    draft: { low, median, high, count, period: period.key, periodStart: period.start, periodEnd: period.end },
    count,
    period,
  };
}

export function validateObservation(input: {
  quantity: unknown;
  amountHt: unknown;
  department: unknown;
  quotedOn: unknown;
  consent: unknown;
  unit: ObservationUnit;
  now?: Date;
}): { error: string } | { quantity: number; amountHt: number; unitPriceHt: number; department: string; quotedOn: string; quarter: ClosedQuarter } {
  if (input.consent !== true) return { error: "L'accord est obligatoire pour déposer un montant." };
  const department = normalizeDepartment(String(input.department ?? ""));
  if (!department) return { error: "Indiquez le département du chantier, par exemple 75 ou 2A." };
  const quotedOn = String(input.quotedOn ?? "");
  const quarter = quarterOf(quotedOn);
  if (!quarter) return { error: "Indiquez la date du devis." };
  const now = input.now ?? new Date();
  if (quotedOn > todayIso(now)) return { error: "La date du devis ne peut pas être dans le futur." };
  if (quotedOn < "2024-01-01") return { error: "La date du devis est trop ancienne pour entrer dans l'observatoire." };
  const unit = input.unit;
  const quantityInput = typeof input.quantity === "number" ? input.quantity : Number(String(input.quantity ?? "").replace(",", "."));
  const amountInput = typeof input.amountHt === "number" ? input.amountHt : Number(String(input.amountHt ?? "").replace(/\s/g, "").replace(",", "."));
  const quantity = unit === "forfait" ? 1 : Math.round(quantityInput * 100) / 100;
  const amountHt = Math.round(amountInput * 100) / 100;
  if (unit !== "forfait" && (!Number.isFinite(quantity) || quantity < 0.5 || quantity > 100000)) {
    return { error: "Indiquez une quantité entre 0,5 et 100 000." };
  }
  if (!Number.isFinite(amountHt) || amountHt <= 0) return { error: "Indiquez le montant hors taxe du devis." };
  const unitPriceHt = Math.round((amountHt / quantity) * 100) / 100;
  const bounds = UNIT_PRICE_BOUNDS[unit];
  if (unitPriceHt < bounds.min || unitPriceHt > bounds.max) {
    return { error: "Ce montant est hors des limites acceptées pour cette unité." };
  }
  return { quantity, amountHt, unitPriceHt, department, quotedOn, quarter };
}
