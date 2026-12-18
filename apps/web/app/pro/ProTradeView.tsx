import Link from "next/link";
import { SEO_CITIES, cityName } from "../../config/seo";
import { deMetier, type TradeAudience } from "../../config/audiences";
import type { TradeProfile } from "../../config/trades";
import { SITE_NAME, SITE_URL } from "../../lib/site";
import { JsonLd } from "../components/JsonLd";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

type Props = {
  trade: TradeProfile;
  copy: TradeAudience;
};

export function ProTradeView({ trade, copy }: Props) {
  const path = `/pro/${trade.slug}`;
  return (
    <div className="home">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Artisans et entreprises", item: `${SITE_URL}/pro` },
              { "@type": "ListItem", position: 3, name: trade.label, item: `${SITE_URL}${path}` },
            ],
          },
          {
            "@type": "WebPage",
            name: copy.proTitle,
            url: `${SITE_URL}${path}`,
            description: copy.proMeta,
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
            audience: { "@type": "BusinessAudience", name: "Artisans et entreprises du bâtiment" },
          },
        ],
      }} />
      <SiteHeader audience="artisan" />
      <section className="quote-hero">
        <div className="quote-wrap">
          <p className="quote-crumb">
            <Link href="/pro">Artisans et entreprises</Link>
            <span>/</span>
            {trade.label}
          </p>
          <h1>{copy.proTitle}</h1>
          <p>{copy.proLead}</p>
          <p>{copy.proDetail}</p>
          <Link className="home-btn" href={`/pro/inscription?activite=${trade.slug}`}>Créer mon espace {trade.label.toLowerCase()}</Link>
        </div>
      </section>

      <section className="home-section">
        <h2>Ce que contient une demande</h2>
        <p className="sub">Le particulier prépare ces éléments. Vous les lisez avant de répondre.</p>
        <div className="home-steps">
          {trade.prepare.map((item, index) => (
            <article key={item} className="home-step">
              <span>{index + 1}</span>
              <h3>{item}</h3>
              <p>Le particulier l&apos;indique dans sa demande.</p>
            </article>
          ))}
        </div>
      </section>

      <div className="home-band">
        <section className="home-section">
          <h2>Les ouvrages demandés</h2>
          <p className="sub">Chaque type ouvre une demande distincte. Vous ne chiffrez que les vôtres.</p>
          <div className="home-trades">
            {trade.workTypes.map((item) => (
              <article key={item} className="home-trade">
                <strong>{item}</strong>
                <span>{trade.label}</span>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="home-section">
        <h2>Villes déjà ouvertes aux demandes</h2>
        <p className="sub">Le particulier indique sa ville. Vous répondez si le chantier est dans votre zone. Voici les pages où il dépose sa demande {deMetier(trade.label)}.</p>
        <div className="quote-wrap quote-others">
          <div>
            {SEO_CITIES.map((city) => (
              <Link key={city} href={`/devis/${trade.slug}/${city}`}>{cityName(city)}</Link>
            ))}
          </div>
        </div>
        <p className="sub"><Link href={`/devis/${trade.slug}`}>La page pour les particuliers</Link></p>
      </section>
      <SiteFooter />
    </div>
  );
}
