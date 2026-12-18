import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { customerDescription } from "../../../config/audiences";
import { TRADES, getTrade } from "../../../config/trades";
import { QuoteView } from "../QuoteView";

type Params = { params: Promise<{ metier: string }>; searchParams?: { ville?: string | string[] } };

function readCity(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim().slice(0, 80);
}

export const revalidate = 3600;

export function generateStaticParams() {
  return TRADES.map((trade) => ({ metier: trade.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return { title: "Demande de devis" };
  const title = `Devis ${trade.label.toLowerCase()}`;
  const description = customerDescription(trade);
  return {
    title,
    description,
    alternates: { canonical: `/devis/${trade.slug}` },
    openGraph: { title, description, url: `/devis/${trade.slug}` },
  };
}

export default async function DevisMetierPage({ params, searchParams }: Params) {
  const { metier } = await params;
  const trade = getTrade(metier);
  if (!trade) return notFound();
  const prefillCity = readCity(searchParams?.ville);
  return <QuoteView trade={trade} prefillCity={prefillCity || undefined} />;
}
