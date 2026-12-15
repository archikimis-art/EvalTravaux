import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { canIssueQuote, currentInsurances, currentKbis, getRecord } from "../../../../lib/showcase";

export const dynamic = "force-dynamic";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const REPLIES = path.join(process.cwd(), "data", "replies.json");

type LeadRow = {
  id: string;
  title?: string;
  city?: string;
  trade?: string;
  createdAt?: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  status?: string;
  postalCode?: string | null;
  contactFirstName?: string | null;
  contactLastName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  streetAddress?: string | null;
};

type Reply = { professionalId: string; leadId: string; message: string; createdAt: string };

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

async function readReplies(): Promise<Reply[]> {
  try {
    const parsed = JSON.parse(await fs.readFile(REPLIES, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const professionalId = request.nextUrl.searchParams.get("professionalId") ?? "";
  if (!validId(professionalId)) return NextResponse.json({ message: "Identifiant artisan invalide." }, { status: 400 });
  const authorization = request.headers.get("authorization");
  if (!(await canEdit(professionalId, authorization))) {
    return NextResponse.json({ message: "Connectez-vous pour voir les demandes." }, { status: 401 });
  }

  const record = await getRecord(professionalId);
  const kbisValid = Boolean(record && currentKbis(record));
  const insuranceValid = Boolean(record && currentInsurances(record).length > 0);
  const ready = canIssueQuote(record);
  let leads: LeadRow[] = [];
  try {
    const response = await fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/leads`, {
      headers: authorization ? { Authorization: authorization } : {},
    });
    if (response.ok) {
      const body = await response.json();
      if (Array.isArray(body)) leads = body;
    }
  } catch {
    leads = [];
  }

  if (ready) {
    const missing = leads.some((lead) => lead.contactFirstName === undefined || lead.contactEmail === undefined);
    if (missing && authorization) {
      try {
        const response = await fetch(`${API_URL}/api/dashboard/professionals/${professionalId}/lead-contacts`, {
          headers: { Authorization: authorization },
        });
        if (response.ok) {
          const contacts = await response.json() as LeadRow[];
          const byId = new Map(contacts.map((item) => [item.id, item]));
          leads = leads.map((lead) => ({ ...lead, ...byId.get(lead.id) }));
        }
      } catch {
        // L'ancienne API renvoie déjà les coordonnées dans la liste.
      }
    }
  }

  const replies = (await readReplies()).filter((item) => item.professionalId === professionalId);
  const safe = leads.map((lead) => ({
    id: lead.id,
    title: lead.title ?? "Demande",
    city: lead.city ?? "",
    postalCode: lead.postalCode ?? "",
    trade: lead.trade ?? "",
    createdAt: lead.createdAt ?? "",
    budgetMin: lead.budgetMin ?? null,
    budgetMax: lead.budgetMax ?? null,
    status: lead.status ?? "",
    contactFirstName: ready ? lead.contactFirstName ?? null : null,
    contactLastName: ready ? lead.contactLastName ?? null : null,
    contactEmail: ready ? lead.contactEmail ?? null : null,
    contactPhone: ready ? lead.contactPhone ?? null : null,
    streetAddress: ready ? lead.streetAddress ?? null : null,
    contactLocked: !ready,
    reply: replies.find((item) => item.leadId === lead.id)?.message ?? "",
  }));

  return NextResponse.json({ canReply: ready, kbisValid, insuranceValid, leads: safe });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const professionalId = String(body?.professionalId ?? "");
  const leadId = String(body?.leadId ?? "");
  const message = String(body?.message ?? "").replace(/[<>]/g, "").trim().slice(0, 1000);
  if (!validId(professionalId) || !/^[a-zA-Z0-9_-]{8,40}$/.test(leadId)) {
    return NextResponse.json({ message: "Demande introuvable." }, { status: 400 });
  }
  if (!(await canEdit(professionalId, request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Connectez-vous pour émettre un devis." }, { status: 401 });
  }
  const record = await getRecord(professionalId);
  if (!record || !currentKbis(record)) {
    return NextResponse.json({ message: "L'extrait Kbis n'est pas en cours de validité. Le devis n'est pas émis." }, { status: 403 });
  }
  if (currentInsurances(record).length === 0) {
    return NextResponse.json({ message: "L'assurance n'est pas en cours de validité. Le devis n'est pas émis." }, { status: 403 });
  }
  if (message.length < 10) {
    return NextResponse.json({ message: "Le devis doit compter au moins une phrase." }, { status: 400 });
  }
  const replies = await readReplies();
  const next = replies.filter((item) => !(item.professionalId === professionalId && item.leadId === leadId));
  next.push({ professionalId, leadId, message, createdAt: new Date().toISOString() });
  await fs.mkdir(path.dirname(REPLIES), { recursive: true });
  await fs.writeFile(REPLIES, JSON.stringify(next, null, 2), "utf8");
  return NextResponse.json({ ok: true });
}
