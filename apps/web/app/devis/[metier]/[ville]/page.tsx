import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_CITIES, getDevisSlugs } from "../../../../config/seo";
import { getTrade } from "../../../../config/trades";
import { QuoteView } from "../../QuoteView";

type Params = { params: Promise<{ metier: string; ville: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return getDevisSlugs().map((slug) => {
    const parts = slug["metier-ville"].split("-");
    return { metier: parts[0] ?? "", ville: parts.slice(1).join("-") };
  });
}

function cityLabelFrom(slug: string): string {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier, ville } = await params;
  const trade = getTrade(metier);
  if (!trade || !ville) return { title: "Demande de devis – EvalTravaux" };
  const city = cityLabelFrom(ville);
  return {
    title: `Devis ${trade.label} ${city} – EvalTravaux`,
    description: `Devis gratuit de ${trade.label.toLowerCase()} à ${city}. ${trade.short}`,
  };
}

export default async function SeoDevisPage({ params }: Params) {
  const { metier, ville } = await params;
  const trade = getTrade(metier);
  const knownCity = (SEO_CITIES as readonly string[]).includes(ville);
  if (!trade || !ville || !knownCity) return notFound();
  return <QuoteView trade={trade} cityLabel={cityLabelFrom(ville)} />;
}
