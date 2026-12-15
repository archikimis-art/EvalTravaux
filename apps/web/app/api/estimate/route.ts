import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export type EstimateBody = {
  description?: string;
  workType?: string;
  surface?: number;
  budget?: string;
  trade?: string;
  city?: string;
};

export type EstimateLine = { label: string; amount: number };
export type EstimateResponse = { lines: EstimateLine[]; total: number };

/** Mock estimation when backend is unavailable (base sur surface + type). */
function mockEstimate(body: EstimateBody): EstimateResponse {
  const surface = body.surface && body.surface > 0 ? body.surface : 20;
  const trade = (body.trade ?? "").toLowerCase();
  const rates: Record<string, [string, number][]> = {
    électricien: [["Déplacement et diagnostic", 180], ["Tableau et protections", 45], ["Circuits et prises", 35]],
    plombier: [["Déplacement", 150], ["Fourniture", 40], ["Pose", 35]],
    peintre: [["Protection et préparation", 12], ["Enduit", 15], ["Peinture", 18]],
    couvreur: [["Sécurisation", 350], ["Couverture", 70], ["Zinguerie", 25]],
    chauffagiste: [["Dépose", 400], ["Appareil", 80], ["Raccordements", 30]],
  };
  const picked = rates[trade] ?? [
    ["Préparation", 25],
    ["Fourniture", 40],
    ["Main-d'œuvre", 35],
  ];
  const lines: EstimateLine[] = picked.map(([label, rate], index) => ({
    label,
    amount: index === 0 ? rate : Math.round(rate * surface),
  }));
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return { lines, total };
}

export async function POST(request: NextRequest) {
  const body: EstimateBody = await request.json().catch(() => ({}));
  try {
    const res = await fetch(`${API_URL}/api/ai/estimate-project`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data: EstimateResponse = await res.json();
      return NextResponse.json(data);
    }
  } catch {
    // Backend indisponible : fallback mock
  }
  return NextResponse.json(mockEstimate(body));
}
