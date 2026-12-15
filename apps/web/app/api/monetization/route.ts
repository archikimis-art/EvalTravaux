import { NextResponse } from "next/server";
import { listHighlighted } from "../../../lib/showcase";
import { FREE_UNTIL_LISTED_ARTISANS, isFreePhase } from "../../../lib/monetization";

export const dynamic = "force-dynamic";

export async function GET() {
  const listed = (await listHighlighted()).length;
  return NextResponse.json({
    free: isFreePhase(listed),
    listed,
    threshold: FREE_UNTIL_LISTED_ARTISANS,
  });
}
