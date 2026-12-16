export type DescribeInput = {
  trade?: string;
  workType?: string;
  detail?: string;
  measureLabel?: string;
  measureValue?: string;
  measureUnit?: "m2" | "count" | "length";
  roomsLabel?: string;
  rooms?: string;
  notes?: string;
  city?: string;
};

function unitSuffix(unit?: DescribeInput["measureUnit"]): string {
  if (unit === "m2") return " m²";
  if (unit === "length") return " m";
  return "";
}

export function describeFromAnswers(input: DescribeInput): string {
  const trade = input.trade?.trim() || "Travaux";
  const work = input.workType?.trim() || "chantier à préciser";
  const place = input.city?.trim();
  const measureName = input.measureLabel?.replace(/ \(.*\)$/, "");
  const sentences = [
    `${trade}${place ? ` à ${place}` : ""}.`,
    `Travaux : ${work}.`,
    input.detail?.trim() ? `Précision : ${input.detail.trim()}.` : "",
    measureName && input.measureValue?.trim()
      ? `${measureName} : ${input.measureValue.trim()}${unitSuffix(input.measureUnit)}.`
      : "",
    input.roomsLabel?.trim() && input.rooms?.trim()
      ? `${input.roomsLabel.trim()} : ${input.rooms.trim()}.`
      : "",
    input.notes?.trim() ? `Indications du client : ${input.notes.trim().replace(/\s+/g, " ")}` : "",
  ].filter(Boolean);
  return sentences.join(" ");
}

export async function polishDescription(facts: string, apiKey: string): Promise<string | null> {
  const prompt = [
    "Réécris ces informations en une description de chantier claire, en français, pour un artisan.",
    "N'ajoute aucun travail, matériau, accès, délai, surface ou prix qui n'est pas déjà écrit.",
    "N'invente rien si une donnée manque. Quatre phrases maximum.",
    "",
    facts,
  ].join("\n");
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
      }),
    },
  );
  if (!response.ok) return null;
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("").trim();
  return text || null;
}
