import { NextRequest, NextResponse } from "next/server";
import { getRecord, normalizeRecord, saveRecord } from "../../../../lib/showcase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function isAdmin(authorization: string | null): Promise<boolean> {
  if (!authorization?.startsWith("Bearer ")) return false;
  try {
    const response = await fetch(`${API_URL}/api/admin/summary`, {
      headers: { Authorization: authorization },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin(request.headers.get("authorization")))) {
    return NextResponse.json({ message: "Accès admin requis." }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  if (!/^[a-zA-Z0-9_-]{8,40}$/.test(id)) {
    return NextResponse.json({ message: "Identifiant invalide." }, { status: 400 });
  }

  const approved = body?.approved === true;
  const previous = await getRecord(id);
  const record = normalizeRecord(
    {
      id,
      companyName: String(body?.companyName ?? previous?.companyName ?? ""),
      trade: String(body?.trade ?? previous?.trade ?? ""),
      city: String(body?.city ?? previous?.city ?? ""),
      siret: String(body?.siret ?? previous?.siret ?? ""),
      website: body?.website ?? previous?.website,
      insurances: previous?.insurances ?? [],
      works: previous?.works ?? [],
      qualifications: previous?.qualifications ?? [],
      kbis: previous?.kbis,
    },
    previous ?? undefined,
  );
  const saved = await saveRecord({ ...record, adminApproved: approved });
  return NextResponse.json({ record: saved, listed: approved });
}
