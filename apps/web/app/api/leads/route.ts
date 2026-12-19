import { NextRequest, NextResponse } from "next/server";
import { isEmail, isPostalCode, normalizeFrPhone } from "../../../lib/intake";

type CreateLeadBody = {
  description?: string;
  workType?: string;
  surface?: number;
  budget?: string;
  trade?: string;
  city?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  postalCode?: string;
  street?: string;
  rgpdConsent?: boolean;
  website?: string;
  questionnaire?: Record<string, unknown>;
  estimateMin?: number;
  estimateMax?: number;
};

function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const PUBLIC_CUSTOMER_ID = process.env.NEXT_PUBLIC_PUBLIC_CUSTOMER_ID || "";

function inferBudget(budget?: string) {
  if (!budget) return { budgetMin: undefined, budgetMax: undefined };
  if (budget.includes("Moins de 5 000")) {
    return { budgetMin: 0, budgetMax: 5000 };
  }
  if (budget.includes("5 000 € – 20 000 €")) {
    return { budgetMin: 5000, budgetMax: 20000 };
  }
  if (budget.includes("Plus de 20 000")) {
    return { budgetMin: 20000, budgetMax: 50000 };
  }
  return { budgetMin: undefined, budgetMax: undefined };
}

function inferLeadSize(budget?: string) {
  if (!budget) return "MEDIUM";
  if (budget.includes("Moins de 5 000")) return "SMALL";
  if (budget.includes("Plus de 20 000")) return "LARGE";
  return "MEDIUM";
}

export async function POST(request: NextRequest) {
  const body: CreateLeadBody = await request.json().catch(() => ({}));

  if (clean(body.website, 200)) {
    return NextResponse.json({
      leadId: null,
      trackingNumber: "EVT-IGNORE",
      hasProfessional: false,
    });
  }

  const firstName = clean(body.firstName, 80);
  const lastName = clean(body.lastName, 80);
  const email = clean(body.email, 160).toLowerCase();
  const phone = normalizeFrPhone(clean(body.phone, 30));
  const postalCode = clean(body.postalCode, 5);
  const street = clean(body.street, 160);

  if (!body.trade || !body.city || !body.description) {
    return NextResponse.json(
      { message: "Métier, ville et description sont obligatoires." },
      { status: 400 },
    );
  }
  if (firstName.length < 2 || lastName.length < 2) {
    return NextResponse.json({ message: "Indiquez votre prénom et votre nom." }, { status: 400 });
  }
  if (!isPostalCode(postalCode)) {
    return NextResponse.json({ message: "Le code postal doit comporter 5 chiffres." }, { status: 400 });
  }
  if (!isEmail(email)) {
    return NextResponse.json({ message: "Indiquez une adresse e-mail valide." }, { status: 400 });
  }
  if (!phone) {
    return NextResponse.json({ message: "Indiquez un numéro de téléphone français à 10 chiffres." }, { status: 400 });
  }
  if (body.rgpdConsent !== true) {
    return NextResponse.json({ message: "Cochez le consentement pour envoyer la demande." }, { status: 400 });
  }

  if (!PUBLIC_CUSTOMER_ID) {
    return NextResponse.json(
      {
        message:
          "Configuration manquante côté serveur (NEXT_PUBLIC_PUBLIC_CUSTOMER_ID).",
      },
      { status: 500 },
    );
  }

  const { budgetMin, budgetMax } = inferBudget(body.budget);
  const size = inferLeadSize(body.budget);

  const titleParts: string[] = [];
  if (body.workType) titleParts.push(body.workType);
  if (body.trade) titleParts.push(body.trade);
  if (body.city) titleParts.push(`à ${body.city}`);
  const title = titleParts.join(" – ") || "Demande de devis travaux";

  const payload = {
    customerId: PUBLIC_CUSTOMER_ID,
    title,
    description: body.description,
    trade: body.trade,
    city: body.city,
    contactFirstName: firstName,
    contactLastName: lastName,
    contactEmail: email,
    contactPhone: phone,
    postalCode,
    streetAddress: street || undefined,
    surface: body.surface,
    budgetMin,
    budgetMax,
    size,
    questionnaire: body.questionnaire ?? undefined,
    estimateMin: Number.isFinite(body.estimateMin) ? body.estimateMin : undefined,
    estimateMax: Number.isFinite(body.estimateMax) ? body.estimateMax : undefined,
    rgpdConsent: true,
  };

  try {
    const res = await fetch(`${API_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { message: data?.message || "Erreur lors de la création du lead." },
        { status: res.status },
      );
    }

    return NextResponse.json({
      leadId: data.leadId ?? null,
      trackingNumber: data.trackingNumber ?? null,
      hasProfessional: Boolean(data.hasProfessional),
    });
  } catch {
    return NextResponse.json(
      { message: "Impossible de contacter l’API EvalTravaux." },
      { status: 502 },
    );
  }
}
