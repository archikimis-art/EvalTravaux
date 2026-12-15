import { NextRequest, NextResponse } from "next/server";
import { indexedEstimate } from "../../../lib/indexedPrices";

export type EstimateBody = {
  description?: string;
  workType?: string;
  surface?: number;
  budget?: string;
  trade?: string;
  city?: string;
};

export async function POST(request: NextRequest) {
  const body: EstimateBody = await request.json().catch(() => ({}));
  try {
    const priced = await indexedEstimate(body);
    return NextResponse.json(priced);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Index indisponible";
    return NextResponse.json({ message }, { status: 503 });
  }
}
