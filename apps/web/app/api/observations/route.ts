import { NextRequest, NextResponse } from "next/server";
import { canIssueQuote, getRecord } from "../../../lib/showcase";
import { listOwn, observationBoard, observationStatus, removeObservation, saveObservation } from "../../../lib/priceObservatory";

export const dynamic = "force-dynamic";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

function validId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,40}$/.test(id);
}

async function canEdit(professionalId: string, authorization: string | null): Promise<boolean> {
  if (!authorization?.startsWith("Bearer ")) return false;
  try {
    const response = await fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/summary`, {
      headers: { Authorization: authorization },
    });
    if (response.ok) return true;
    if (response.status === 401 || response.status === 403) return false;
  } catch {
    // API arrêtée : en local, le jeton présent suffit.
  }
  return process.env.NODE_ENV !== "production";
}

export async function GET(request: NextRequest) {
  const mine = request.nextUrl.searchParams.get("mine") ?? "";
  if (mine) {
    if (!validId(mine)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
    if (!(await canEdit(mine, request.headers.get("authorization")))) {
      return NextResponse.json({ message: "Connectez-vous pour voir vos dépôts." }, { status: 401 });
    }
    const lines = await listOwn(mine);
    return NextResponse.json({
      lines: lines.map((line) => ({
        id: line.id,
        trade: line.trade,
        work: line.work,
        unit: line.unit,
        quantity: line.quantity,
        amountHt: line.amountHt,
        department: line.department,
        quotedOn: line.quotedOn,
        quarter: line.quarter,
        quarterClosed: line.quarterClosed,
      })),
    });
  }

  const trade = request.nextUrl.searchParams.get("trade") ?? "";
  const work = request.nextUrl.searchParams.get("work") ?? "";
  if (trade && !work) {
    const works = await observationBoard(trade);
    return NextResponse.json({
      works: works.map((item) => ({
        work: item.work,
        unit: item.unit,
        count: item.count,
        needed: item.needed,
        period: item.period,
        published: item.published
          ? { low: item.published.low, high: item.published.high, count: item.published.count, unit: item.published.unit }
          : null,
      })),
    });
  }
  const status = await observationStatus(trade, work);
  return NextResponse.json({
    published: status.published
      ? {
          low: status.published.low,
          median: status.published.median,
          high: status.published.high,
          count: status.published.count,
          period: status.published.period,
          periodStart: status.published.periodStart,
          periodEnd: status.published.periodEnd,
          unit: status.published.unit,
          computedOn: status.published.computedOn,
        }
      : null,
    count: status.count,
    needed: status.needed,
    period: status.period,
    unit: status.unit,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const professionalId = String(body?.professionalId ?? "");
  if (!validId(professionalId)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
  if (!(await canEdit(professionalId, request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Connectez-vous pour déposer un montant." }, { status: 401 });
  }
  const record = await getRecord(professionalId);
  if (!canIssueQuote(record)) {
    return NextResponse.json({ message: "Le dépôt est réservé à un professionnel en règle." }, { status: 403 });
  }
  const saved = await saveObservation({
    professionalId,
    trade: String(body?.trade ?? ""),
    work: String(body?.work ?? ""),
    quantity: body?.quantity,
    amountHt: body?.amountHt,
    department: body?.department,
    quotedOn: body?.quotedOn,
    consent: body?.consent,
  });
  if ("error" in saved) return NextResponse.json({ message: saved.error }, { status: saved.status });
  const timing =
    saved.quarter.key === saved.closed.key
      ? `Elle entre dans la fourchette de ${saved.quarter.key} si au moins 10 artisans ont déposé cette prestation.`
      : saved.quarter.start > saved.closed.end
        ? `Le trimestre ${saved.quarter.key} est encore ouvert : ce montant n'est pas encore affiché.`
        : `Elle est rattachée à ${saved.quarter.key}. La fourchette affichée utilise le dernier trimestre clos, ${saved.closed.key}.`;
  return NextResponse.json({
    ok: true,
    replaced: saved.replaced,
    quarter: saved.quarter.key,
    unit: saved.line.unit,
    message: saved.replaced
      ? `Ligne mise à jour pour ${saved.quarter.key}. ${timing}`
      : `Ligne enregistrée pour ${saved.quarter.key}. ${timing}`,
  });
}

export async function DELETE(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const professionalId = String(body?.professionalId ?? "");
  const id = String(body?.id ?? "");
  if (!validId(professionalId) || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
    return NextResponse.json({ message: "Ligne introuvable." }, { status: 400 });
  }
  if (!(await canEdit(professionalId, request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Connectez-vous pour retirer un montant." }, { status: 401 });
  }
  const removed = await removeObservation(professionalId, id);
  if (!removed) return NextResponse.json({ message: "Ligne introuvable." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
