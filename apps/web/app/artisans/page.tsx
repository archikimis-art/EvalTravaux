import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "../components/AdSlot";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { listHighlighted } from "../../lib/showcase";
import { TRADES, getTrade } from "../../config/trades";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Professionnels sélectionnés",
  description: "Professionnels sélectionnés par EvalTravaux. Le badge RGE, quand il est là, vient de l'annuaire ADEME.",
  alternates: { canonical: "/artisans" },
};

function tradeLabel(slug: string): string {
  return TRADES.find((trade) => trade.slug === slug)?.label ?? slug;
}

export default async function ArtisansPage({ searchParams }: { searchParams: { metier?: string } }) {
  const trade = searchParams.metier ?? "";
  const artisans = await listHighlighted(trade || undefined);

  return (
    <div className="home">
      <SiteHeader />
      <main className="home-section artisan-page">
        <h1>Professionnels sélectionnés</h1>
        <p className="sub">
          Cette page s&apos;adresse aux particuliers : ce sont les professionnels publiés. Le badge RGE, quand il est là, vient de l&apos;annuaire ADEME.
        </p>
        <p className="sub">
          Vous exercez un de ces métiers ? <Link href={getTrade(trade) ? `/pro/${trade}` : "/pro"}>Les demandes se lisent ici</Link>.
        </p>
        <AdSlot />
        <div className="artisan-filters">
          <Link href="/artisans" className={!trade ? "is-selected" : ""}>Tous</Link>
          {TRADES.map((item) => (
            <Link key={item.slug} href={`/artisans?metier=${item.slug}`} className={trade === item.slug ? "is-selected" : ""}>
              {item.label}
            </Link>
          ))}
        </div>
        {artisans.length === 0 && (
          <p className="artisan-empty">Les premiers professionnels validés apparaîtront ici. Votre demande de devis, elle, peut déjà être enregistrée : nous sélectionnons un professionnel disponible dans votre secteur.</p>
        )}
        <div className="artisan-grid">
          {artisans.map((artisan) => (
            <Link key={artisan.id} href={`/artisans/${artisan.id}`} className="artisan-card">
              <strong>{artisan.companyName}</strong>
              <span>{tradeLabel(artisan.trade)} · {artisan.city}</span>
              <div className="badge-row">
                {artisan.qualifications.filter((item) => item.confirmed).map((item) => (
                  <em key={`${item.code}-${item.domain}`} className="badge badge-qual">RGE · {item.domain}</em>
                ))}
              </div>
              <p>{artisan.works[0]?.title ?? "Site de l'entreprise publié"}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
