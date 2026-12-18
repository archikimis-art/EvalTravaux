import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { audienceForSlug } from "../../../config/audiences";
import { TRADES } from "../../../config/trades";
import { ProTradeView } from "../ProTradeView";

type Params = { params: Promise<{ metier: string }> };

export function generateStaticParams() {
  return TRADES.map((trade) => ({ metier: trade.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier } = await params;
  const found = audienceForSlug(metier);
  if (!found) return { title: "Artisans et entreprises" };
  const path = `/pro/${found.trade.slug}`;
  return {
    title: found.copy.proTitle,
    description: found.copy.proMeta,
    alternates: { canonical: path },
    openGraph: { title: found.copy.proTitle, description: found.copy.proMeta, url: path },
  };
}

export default async function ProTradePage({ params }: Params) {
  const { metier } = await params;
  const found = audienceForSlug(metier);
  if (!found) return notFound();
  return <ProTradeView trade={found.trade} copy={found.copy} />;
}
