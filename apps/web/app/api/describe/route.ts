import { NextRequest, NextResponse } from "next/server";
import { describeFromAnswers, polishDescription, type DescribeInput } from "../../../lib/workDescription";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as DescribeInput;
  if (!body.workType?.trim()) {
    return NextResponse.json({ message: "Indiquez d'abord le type de travaux." }, { status: 400 });
  }
  const facts = describeFromAnswers(body);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ description: facts, source: "reponses" });
  }
  try {
    const polished = await polishDescription(facts, apiKey);
    return NextResponse.json({ description: polished || facts, source: polished ? "ia" : "reponses" });
  } catch {
    return NextResponse.json({ description: facts, source: "reponses" });
  }
}
