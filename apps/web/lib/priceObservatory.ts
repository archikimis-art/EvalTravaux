import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import {
  MIN_OBSERVATIONS,
  canonicalWork,
  hasOfficialPrice,
  lastClosedQuarter,
  observationUnit,
  quarterOf,
  resolveTrade,
  summarize,
  validateObservation,
  type ClosedQuarter,
  type ObservationUnit,
  type RangeDraft,
} from "./observatoryRules";

const FILE = process.env.OBSERVATORY_FILE || path.join(process.cwd(), "data", "observations.json");

export type StoredObservation = {
  id: string;
  professionalId: string;
  trade: string;
  work: string;
  unit: ObservationUnit;
  quantity: number;
  amountHt: number;
  unitPriceHt: number;
  department: string;
  quotedOn: string;
  submittedAt: string;
  consent: true;
};

export type PublishedObservation = RangeDraft & {
  trade: string;
  work: string;
  unit: ObservationUnit;
  computedOn: string;
};

export type ObservationStatus = {
  published: PublishedObservation | null;
  count: number;
  needed: number;
  period: string;
  unit: ObservationUnit | null;
  work?: string;
};

let chain: Promise<unknown> = Promise.resolve();

function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readAll(): Promise<StoredObservation[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(lines: StoredObservation[]): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(lines, null, 2), "utf8");
}

function comparable(lines: StoredObservation[], trade: string, work: string, unit: ObservationUnit): StoredObservation[] {
  return lines.filter((line) => line.trade === trade && line.work === work && line.unit === unit && line.consent === true);
}

export async function observationBoard(tradeInput: string, now = new Date()): Promise<ObservationStatus[]> {
  const trade = resolveTrade(tradeInput);
  if (!trade) return [];
  const lines = await readAll();
  const computedOn = now.toISOString().slice(0, 10);
  return trade.prices
    .filter((band) => !band.range.includes("€"))
    .map((band) => {
      const unit = observationUnit(trade.slug, band.label);
      const summary = summarize(comparable(lines, trade.slug, band.label, unit), now);
      return {
        published: summary.draft ? { ...summary.draft, trade: trade.slug, work: band.label, unit, computedOn } : null,
        count: summary.count,
        needed: MIN_OBSERVATIONS,
        period: summary.period.key,
        unit,
        work: band.label,
      };
    });
}

export async function observationStatus(tradeInput: string, workInput: string, now = new Date()): Promise<ObservationStatus> {
  const trade = resolveTrade(tradeInput);
  const empty = { published: null, count: 0, needed: MIN_OBSERVATIONS, period: lastClosedQuarter(now).key, unit: null };
  if (!trade) return empty;
  const work = canonicalWork(trade, workInput);
  if (!work || hasOfficialPrice(trade, work)) return empty;
  const unit = observationUnit(trade.slug, work);
  const lines = comparable(await readAll(), trade.slug, work, unit);
  const summary = summarize(lines, now);
  const computedOn = now.toISOString().slice(0, 10);
  return {
    published: summary.draft
      ? { ...summary.draft, trade: trade.slug, work, unit, computedOn }
      : null,
    count: summary.count,
    needed: MIN_OBSERVATIONS,
    period: summary.period.key,
    unit,
  };
}

export async function listOwn(professionalId: string): Promise<Array<StoredObservation & { quarter: string; quarterClosed: boolean }>> {
  const closed = lastClosedQuarter();
  const lines = (await readAll()).filter((line) => line.professionalId === professionalId);
  return lines
    .map((line) => {
      const quarter = quarterOf(line.quotedOn);
      return { ...line, quarter: quarter?.key ?? "", quarterClosed: quarter?.key === closed.key };
    })
    .sort((left, right) => right.quotedOn.localeCompare(left.quotedOn));
}

export async function saveObservation(input: {
  professionalId: string;
  trade: string;
  work: string;
  quantity: unknown;
  amountHt: unknown;
  department: unknown;
  quotedOn: unknown;
  consent: unknown;
}): Promise<{ error: string; status: number } | { line: StoredObservation; replaced: boolean; quarter: ClosedQuarter; closed: ClosedQuarter }> {
  const trade = resolveTrade(input.trade);
  if (!trade) return { error: "Métier inconnu.", status: 400 };
  const work = canonicalWork(trade, input.work);
  if (!work) return { error: "Prestation inconnue.", status: 400 };
  if (hasOfficialPrice(trade, work)) {
    return { error: "Cette prestation a déjà un prix officiel. Elle n'entre pas dans l'observatoire.", status: 400 };
  }
  const unit = observationUnit(trade.slug, work);
  const checked = validateObservation({
    quantity: input.quantity,
    amountHt: input.amountHt,
    department: input.department,
    quotedOn: input.quotedOn,
    consent: input.consent,
    unit,
  });
  if ("error" in checked) return { error: checked.error, status: 400 };

  return exclusive(async () => {
    const lines = await readAll();
    const index = lines.findIndex(
      (line) =>
        line.professionalId === input.professionalId &&
        line.trade === trade.slug &&
        line.work === work &&
        line.unit === unit &&
        quarterOf(line.quotedOn)?.key === checked.quarter.key,
    );
    const previous = index >= 0 ? lines[index] : null;
    const line: StoredObservation = {
      id: previous?.id ?? randomUUID(),
      professionalId: input.professionalId,
      trade: trade.slug,
      work,
      unit,
      quantity: checked.quantity,
      amountHt: checked.amountHt,
      unitPriceHt: checked.unitPriceHt,
      department: checked.department,
      quotedOn: checked.quotedOn,
      submittedAt: new Date().toISOString(),
      consent: true,
    };
    if (index >= 0) lines[index] = line;
    else lines.push(line);
    await writeAll(lines);
    return { line, replaced: Boolean(previous), quarter: checked.quarter, closed: lastClosedQuarter() };
  });
}

export async function removeObservation(professionalId: string, id: string): Promise<boolean> {
  return exclusive(async () => {
    const lines = await readAll();
    const next = lines.filter((line) => !(line.id === id && line.professionalId === professionalId));
    if (next.length === lines.length) return false;
    await writeAll(next);
    return true;
  });
}
