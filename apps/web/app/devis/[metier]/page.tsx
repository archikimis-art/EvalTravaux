import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TRADES, getTrade } from "../../../config/trades";
import { SITE_DESCRIPTION } from "../../../lib/site";
import { QuoteView } from "../QuoteView";

type Params = { params: Promise<{ metier: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return TRADES.map((trade) => ({ metier: trade.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return { title: "Demande de devis" };
  const title = `Devis ${trade.label.toLowerCase()}`;
  const description = `Estimation gratuite pour un ${trade.label.toLowerCase()}. ${trade.short} ${SITE_DESCRIPTION}`;
  return {
    title,
    description,
    alternates: { canonical: `/devis/${trade.slug}` },
    openGraph: { title, description, url: `/devis/${trade.slug}` },
  };
}

export default async function DevisMetierPage({ params }: Params) {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return notFound();
  return <QuoteView trade={trade} />;
}
