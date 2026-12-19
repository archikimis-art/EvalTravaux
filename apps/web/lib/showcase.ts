import { promises as fs } from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "artisans.json");
const RGE_API = "https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines";
const RGE_PAGE = "https://data.ademe.fr/datasets/liste-des-entreprises-rge-2";

export type InsuranceKind = "DECENNALE" | "RC_PRO";
export type QualificationCode = "QUALIBAT" | "QUALIFELEC" | "QUALITENR" | "HANDIBAT" | "AUTRE";

export type InsuranceInput = {
  kind: InsuranceKind;
  insurer: string;
  policyNumber: string;
  expiresAt: string;
  documentUrl: string;
};

export type WorkInput = {
  title: string;
  city: string;
  year: number;
  summary: string;
  url?: string;
};

export type QualificationInput = {
  code: QualificationCode;
  label: string;
  expiresAt: string;
  proofUrl: string;
};

export type RgeItem = {
  label: string;
  domain: string;
  expiresAt: string;
  url?: string;
  organism: string;
};

export type KbisInput = {
  issuedAt: string;
  documentUrl: string;
};

export type ArtisanRecord = {
  id: string;
  companyName: string;
  trade: string;
  city: string;
  siret: string;
  website?: string;
  kbis?: KbisInput;
  insurances: InsuranceInput[];
  works: WorkInput[];
  qualifications: QualificationInput[];
  rge: { checkedAt: string; available: boolean; items: RgeItem[] };
  adminApproved?: boolean;
  updatedAt: string;
};

export type PublicArtisan = {
  id: string;
  companyName: string;
  trade: string;
  city: string;
  website?: string;
  kbis?: KbisInput;
  insurances: { kind: InsuranceKind; label: string; insurer: string; expiresAt: string; documentUrl: string }[];
  works: WorkInput[];
  qualifications: { code: string; label: string; expiresAt: string; confirmed: boolean; url?: string; domain?: string }[];
};

const INSURANCE_LABEL: Record<InsuranceKind, string> = {
  DECENNALE: "Assurance décennale",
  RC_PRO: "Responsabilité civile professionnelle",
};

const QUALIFICATION_CODES = new Set<QualificationCode>(["QUALIBAT", "QUALIFELEC", "QUALITENR", "HANDIBAT", "AUTRE"]);

function clip(value: unknown, max: number): string {
  return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);
}

function httpUrl(value: unknown): string | undefined {
  const raw = clip(value, 400);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

export function isCurrentDate(isoDate: string, now = Date.now()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const end = Date.parse(`${isoDate}T23:59:59+01:00`);
  return !Number.isNaN(end) && end >= now;
}

/** L'extrait reste en cours de validité 3 mois après la date imprimée. */
export function kbisValidUntil(issuedAt: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(issuedAt);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const target = month - 1 + 3;
  const targetYear = year + Math.floor(target / 12);
  const targetMonth = ((target % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay = Math.min(day, lastDay);
  return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(targetDay).padStart(2, "0")}`;
}

export function isRecentExtract(isoDate: string, now = Date.now()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const issued = Date.parse(`${isoDate}T12:00:00+01:00`);
  if (Number.isNaN(issued) || issued > now) return false;
  return isCurrentDate(kbisValidUntil(isoDate), now);
}

export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

function insuranceKind(value: unknown): InsuranceKind | null {
  return value === "DECENNALE" || value === "RC_PRO" ? value : null;
}

export function normalizeRecord(input: Partial<ArtisanRecord> & { id: string }, previous?: ArtisanRecord): ArtisanRecord {
  const insurances: InsuranceInput[] = [];
  for (const item of Array.isArray(input.insurances) ? input.insurances.slice(0, 2) : []) {
    const kind = insuranceKind(item?.kind);
    const documentUrl = httpUrl(item?.documentUrl);
    const expiresAt = clip(item?.expiresAt, 10);
    const insurer = clip(item?.insurer, 80);
    const policyNumber = clip(item?.policyNumber, 40);
    if (!kind || !documentUrl || !insurer || !policyNumber || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) continue;
    insurances.push({ kind, insurer, policyNumber, expiresAt, documentUrl });
  }

  const works: WorkInput[] = [];
  const yearMax = new Date().getFullYear() + 1;
  for (const item of Array.isArray(input.works) ? input.works.slice(0, 4) : []) {
    const title = clip(item?.title, 80);
    const city = clip(item?.city, 60);
    const summary = clip(item?.summary, 280);
    const year = Number(item?.year);
    if (title.length < 3 || city.length < 2 || summary.length < 10 || !Number.isInteger(year) || year < 1990 || year > yearMax) continue;
    const url = httpUrl(item?.url);
    works.push({ title, city, year, summary, ...(url ? { url } : {}) });
  }

  const qualifications: QualificationInput[] = [];
  for (const item of Array.isArray(input.qualifications) ? input.qualifications.slice(0, 6) : []) {
    const code = item?.code as QualificationCode;
    const proofUrl = httpUrl(item?.proofUrl);
    const expiresAt = clip(item?.expiresAt, 10);
    const label = clip(item?.label, 80);
    if (!QUALIFICATION_CODES.has(code) || !proofUrl || !label || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) continue;
    qualifications.push({ code, label, expiresAt, proofUrl });
  }

  const siret = clip(input.siret, 14).replace(/\s/g, "");
  const kbisIssuedAt = clip(input.kbis?.issuedAt, 10);
  const kbisUrl = httpUrl(input.kbis?.documentUrl);
  const kbis = kbisUrl && /^\d{4}-\d{2}-\d{2}$/.test(kbisIssuedAt) ? { issuedAt: kbisIssuedAt, documentUrl: kbisUrl } : undefined;
  return {
    id: input.id,
    companyName: clip(input.companyName, 80),
    trade: clip(input.trade, 40),
    city: clip(input.city, 60),
    siret: /^\d{14}$/.test(siret) ? siret : "",
    website: httpUrl(input.website),
    ...(kbis ? { kbis } : {}),
    insurances,
    works,
    qualifications,
    rge: previous?.rge ?? { checkedAt: "", available: false, items: [] },
    adminApproved: input.adminApproved ?? previous?.adminApproved ?? false,
    updatedAt: new Date().toISOString(),
  };
}

export function currentInsurances(record: ArtisanRecord, now = Date.now()) {
  return record.insurances.filter((item) => isCurrentDate(item.expiresAt, now));
}

export function currentKbis(record: ArtisanRecord, now = Date.now()): KbisInput | null {
  return record.kbis && isRecentExtract(record.kbis.issuedAt, now) ? record.kbis : null;
}

/** Émettre un devis exige un extrait Kbis en cours de validité, et une assurance en cours. */
export function canIssueQuote(record: ArtisanRecord | null, now = Date.now()): boolean {
  return Boolean(record && currentKbis(record, now) && currentInsurances(record, now).length > 0);
}

export function canReply(record: ArtisanRecord | null, now = Date.now()): boolean {
  return canIssueQuote(record, now);
}

export function listedReasons(record: ArtisanRecord, now = Date.now()): string[] {
  const reasons: string[] = [];
  const current = currentInsurances(record, now);
  if (current.length === 0) {
    reasons.push(record.insurances.length === 0
      ? "L'inscription reste ouverte. Pour émettre un devis, déposez une attestation dont la date de fin est encore valable."
      : "L'attestation est périmée. Les demandes restent visibles, le devis ne peut pas être émis.");
  } else if (currentKbis(record, now)) {
    reasons.push("Assurance et extrait Kbis en cours de validité : vous pouvez émettre un devis.");
  } else {
    reasons.push("Assurance en cours de validité.");
  }
  for (const item of current) {
    reasons.push(`${INSURANCE_LABEL[item.kind]} en cours jusqu'au ${formatDay(item.expiresAt)} (${item.insurer}).`);
  }
  for (const item of record.insurances.filter((entry) => !isCurrentDate(entry.expiresAt, now))) {
    reasons.push(`${INSURANCE_LABEL[item.kind]} périmée depuis le ${formatDay(item.expiresAt)}.`);
  }
  const kbis = currentKbis(record, now);
  if (!record.kbis) {
    reasons.push("L'extrait Kbis manque. Sans Kbis en cours de validité, le devis ne peut pas être émis.");
  } else if (!kbis) {
    reasons.push(`L'extrait Kbis n'est plus en cours de validité depuis le ${formatDay(kbisValidUntil(record.kbis.issuedAt))}. Le devis ne peut pas être émis.`);
  } else {
    reasons.push(`Extrait Kbis en cours de validité jusqu'au ${formatDay(kbisValidUntil(kbis.issuedAt))}.`);
  }
  if (!record.website && record.works.length === 0) {
    reasons.push("La page publique attend le site de l'entreprise ou un chantier. Cela n'empêche pas de répondre.");
  }
  if (!record.siret) {
    reasons.push("Le SIRET manque : la qualification RGE ne peut pas être cherchée dans l'annuaire ADEME.");
  } else if (!record.rge.available) {
    reasons.push("L'annuaire RGE de l'ADEME n'a pas répondu. Aucun badge RGE n'est affiché.");
  } else if (record.rge.items.length === 0) {
    reasons.push("Ce SIRET n'a pas de qualification RGE en cours dans l'annuaire public.");
  } else {
    reasons.push(`RGE confirmée dans l'annuaire ADEME : ${record.rge.items.map((item) => item.domain).join(", ")}.`);
  }
  return reasons;
}

export function isListed(record: ArtisanRecord, now = Date.now()): boolean {
  if (record.adminApproved && record.companyName.length > 1 && record.city.length > 1 && record.trade.length > 1) {
    return true;
  }
  return currentInsurances(record, now).length > 0 && Boolean(currentKbis(record, now)) && Boolean(record.website || record.works.length > 0) && record.companyName.length > 1 && record.city.length > 1;
}

export function toPublic(record: ArtisanRecord, now = Date.now()): PublicArtisan | null {
  if (!isListed(record, now)) return null;
  const qualifications = [
    ...record.rge.items
      .filter((item) => isCurrentDate(item.expiresAt, now))
      .map((item) => ({
        code: "RGE",
        label: item.label,
        expiresAt: item.expiresAt,
        confirmed: true,
        url: item.url,
        domain: item.domain,
      })),
    ...record.qualifications
      .filter((item) => isCurrentDate(item.expiresAt, now))
      .map((item) => ({
        code: item.code,
        label: item.label,
        expiresAt: item.expiresAt,
        confirmed: false,
        url: item.proofUrl,
      })),
  ];
  return {
    id: record.id,
    companyName: record.companyName,
    trade: record.trade,
    city: record.city,
    website: record.website,
    ...(currentKbis(record, now) ? { kbis: currentKbis(record, now)! } : {}),
    insurances: currentInsurances(record, now).map((item) => ({
      kind: item.kind,
      label: INSURANCE_LABEL[item.kind],
      insurer: item.insurer,
      expiresAt: item.expiresAt,
      documentUrl: item.documentUrl,
    })),
    works: record.works,
    qualifications,
  };
}

async function readAll(): Promise<ArtisanRecord[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(records: ArtisanRecord[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(records, null, 2), "utf8");
}

export async function listRecords(): Promise<ArtisanRecord[]> {
  return readAll();
}

export async function getRecord(id: string): Promise<ArtisanRecord | null> {
  const all = await readAll();
  return all.find((item) => item.id === id) ?? null;
}

export async function listHighlighted(trade?: string): Promise<PublicArtisan[]> {
  const all = await readAll();
  const wanted = trade?.toLowerCase();
  return all
    .map((item) => toPublic(item))
    .filter((item): item is PublicArtisan => item !== null && (!wanted || item.trade.toLowerCase() === wanted));
}

export async function lookupRge(siret: string): Promise<{ available: boolean; items: RgeItem[] }> {
  if (!/^\d{14}$/.test(siret)) return { available: true, items: [] };
  const url = new URL(RGE_API);
  url.searchParams.set("qs", `siret:${siret}`);
  url.searchParams.set("size", "20");
  url.searchParams.set("select", "domaine,nom_qualification,lien_date_fin,url_qualification,organisme,nom_certificat,meta_domaine");
  try {
    const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "EvalTravaux/1.0" } });
    if (!response.ok) return { available: false, items: [] };
    const body = await response.json() as { results?: Array<Record<string, string>> };
    const items: RgeItem[] = [];
    for (const row of body.results ?? []) {
      const expiresAt = String(row.lien_date_fin ?? "").slice(0, 10);
      if (!isCurrentDate(expiresAt)) continue;
      const proof = httpUrl(row.url_qualification);
      items.push({
        label: clip(row.nom_qualification || row.nom_certificat || "RGE", 80),
        domain: clip(row.domaine || row.meta_domaine || "RGE", 80),
        expiresAt,
        organism: clip(row.organisme, 40),
        ...(proof ? { url: proof } : {}),
      });
    }
    return { available: true, items };
  } catch {
    return { available: false, items: [] };
  }
}

export async function saveRecord(record: ArtisanRecord): Promise<ArtisanRecord> {
  const rge = record.siret ? await lookupRge(record.siret) : { available: true, items: [] };
  const next = {
    ...record,
    adminApproved: Boolean(record.adminApproved),
    rge: { ...rge, checkedAt: new Date().toISOString() },
    updatedAt: new Date().toISOString(),
  };
  const all = await readAll();
  const index = all.findIndex((item) => item.id === next.id);
  if (index >= 0) all[index] = next;
  else all.push(next);
  await writeAll(all);
  return next;
}

export async function removeRecord(id: string) {
  const all = await readAll();
  await writeAll(all.filter((item) => item.id !== id));
}

export const RGE_SOURCE = RGE_PAGE;
export const INSURANCE_LABELS = INSURANCE_LABEL;
