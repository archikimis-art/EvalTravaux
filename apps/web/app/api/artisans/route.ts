import { NextRequest, NextResponse } from "next/server";
import {
  canReply,
  getRecord,
  isListed,
  listedReasons,
  listHighlighted,
  normalizeRecord,
  removeRecord,
  saveRecord,
  toPublic,
} from "../../../lib/showcase";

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
    // API arrêtée : en local, le jeton présent suffit pour remplir la vitrine.
  }
  return process.env.NODE_ENV !== "production";
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const trade = request.nextUrl.searchParams.get("trade") ?? "";
  const mine = request.nextUrl.searchParams.get("mine");
  if (mine) {
    if (!validId(mine)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
    if (!(await canEdit(mine, request.headers.get("authorization")))) {
      return NextResponse.json({ message: "Connectez-vous pour modifier cette vitrine." }, { status: 401 });
    }
    const record = await getRecord(mine);
    return NextResponse.json({
      record,
      listed: record ? isListed(record) : false,
      canReply: canReply(record),
      reasons: record ? listedReasons(record) : ["L'inscription est ouverte. L'assurance et l'extrait Kbis ne sont pas encore déposés."],
    });
  }
  if (id) {
    if (!validId(id)) return NextResponse.json({ message: "Introuvable." }, { status: 404 });
    const record = await getRecord(id);
    const pub = record ? toPublic(record) : null;
    if (!pub) return NextResponse.json({ message: "Cette vitrine n'est pas publiée." }, { status: 404 });
    return NextResponse.json(pub);
  }
  return NextResponse.json(await listHighlighted(trade || undefined));
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!validId(id)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
  if (!(await canEdit(id, request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Connectez-vous pour modifier cette vitrine." }, { status: 401 });
  }
  const previous = await getRecord(id);
  const record = normalizeRecord({ ...body, id }, previous ?? undefined);
  if (record.companyName.length < 2 || record.city.length < 2 || record.trade.length < 2) {
    return NextResponse.json({ message: "Le nom, le métier et la ville sont obligatoires." }, { status: 400 });
  }
  const saved = await saveRecord(record);
  return NextResponse.json({
    record: saved,
    listed: isListed(saved),
    canReply: canReply(saved),
    reasons: listedReasons(saved),
    publicProfile: toPublic(saved),
  });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!validId(id)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
  if (!(await canEdit(id, request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Connectez-vous pour modifier cette vitrine." }, { status: 401 });
  }
  await removeRecord(id);
  return NextResponse.json({ ok: true });
}
