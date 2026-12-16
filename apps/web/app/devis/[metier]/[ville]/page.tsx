import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_CITIES, cityName, getDevisSlugs } from "../../../../config/seo";
import { getTrade } from "../../../../config/trades";
import { SITE_DESCRIPTION } from "../../../../lib/site";
import { QuoteView } from "../../QuoteView";

type Params = { params: Promise<{ metier: string; ville: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return getDevisSlugs().map((slug) => {
    const parts = slug["metier-ville"].split("-");
    return { metier: parts[0] ?? "", ville: parts.slice(1).join("-") };
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { metier, ville } = await params;
  const trade = getTrade(metier);
  if (!trade || !ville) return { title: "Demande de devis" };
  const city = cityName(ville);
  const title = `Devis ${trade.label.toLowerCase()} à ${city}`;
  const description = `Estimation gratuite pour un ${trade.label.toLowerCase()} à ${city}. ${trade.short} ${SITE_DESCRIPTION}`;
  const path = `/devis/${trade.slug}/${ville}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

export default async function SeoDevisPage({ params }: Params) {
  const { metier, ville } = await params;
  const trade = getTrade(metier);
  const knownCity = (SEO_CITIES as readonly string[]).includes(ville);
  if (!trade || !ville || !knownCity) return notFound();
  return <QuoteView trade={trade} cityLabel={cityName(ville)} citySlug={ville} />;
}
