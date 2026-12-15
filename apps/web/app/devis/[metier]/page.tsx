import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TRADES, getTrade } from "../../../config/trades";
import { QuoteView } from "../QuoteView";

type Params = { params: Promise<{ metier: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return TRADES.map((trade) => ({ metier: trade.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return { title: "Demande de devis – EvalTravaux" };
  return {
    title: `Devis ${trade.label} – EvalTravaux`,
    description: `Demandez un devis gratuit de ${trade.label.toLowerCase()}. ${trade.short}`,
  };
}

export default async function DevisMetierPage({ params }: Params) {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return notFound();
  return <QuoteView trade={trade} />;
}
