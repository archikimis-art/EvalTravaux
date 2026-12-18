import type { Metadata } from "next";
import Link from "next/link";
import { getAudience } from "../../config/audiences";
import { TRADES } from "../../config/trades";
import { SITE_NAME, SITE_URL } from "../../lib/site";
import { FREE_UNTIL_LISTED_ARTISANS } from "../../lib/monetization";
import { JsonLd } from "../components/JsonLd";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

const TITLE = "Demandes de travaux pour les artisans et les entreprises";
const DESCRIPTION =
  "Artisans et entreprises du bâtiment : lisez les demandes de votre métier et choisissez les chantiers. L'inscription est ouverte.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pro" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/pro" },
};

export default function ProHomePage() {
  return (
    <div className="home">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            name: TITLE,
            url: `${SITE_URL}/pro`,
            description: DESCRIPTION,
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
            audience: { "@type": "BusinessAudience", name: "Artisans et entreprises du bâtiment" },
          },
        ],
      }} />
      <SiteHeader audience="artisan" ctaHref="/pro/inscription" />
      <section className="quote-hero">
        <div className="quote-wrap">
          <p className="home-kicker">Pour les artisans et les entreprises</p>
          <h1>Recevez des demandes de travaux de votre métier.</h1>
          <p>
            Plomberie, toiture, façade, chauffage ou rénovation : chaque demande décrit un chantier. Vous la lisez, puis vous décidez d&apos;y répondre.
          </p>
          <p>
            L&apos;inscription est ouverte. Les demandes restent gratuites tant que moins de {FREE_UNTIL_LISTED_ARTISANS} artisans sont publiés.
          </p>
          <Link className="home-btn" href="/pro/inscription">Créer mon espace</Link>
        </div>
      </section>

      <section className="home-section">
        <h2>Trois temps, de votre côté</h2>
        <p className="sub">Rien n&apos;est signé sur le site. Le prix engagé est celui de votre devis.</p>
        <div className="home-steps">
          <article className="home-step">
            <span>1</span>
            <h3>Vous ouvrez l&apos;espace</h3>
            <p>Vous indiquez l&apos;activité, la ville et l&apos;entreprise. L&apos;accès est immédiat.</p>
          </article>
          <article className="home-step">
            <span>2</span>
            <h3>Vous lisez le chantier</h3>
            <p>Le métier, la ville et la description sont là avant votre réponse.</p>
          </article>
          <article className="home-step">
            <span>3</span>
            <h3>Vous choisissez</h3>
            <p>Vous chiffrez les demandes de votre zone. Les autres restent sans suite.</p>
          </article>
        </div>
      </section>

      <div className="home-band">
        <section className="home-section">
          <h2>Choisissez votre activité</h2>
          <p className="sub">Chaque métier a sa page : le texte décrit les demandes que vous pouvez recevoir.</p>
          <div className="home-trades">
            {TRADES.map((trade) => (
              <Link key={trade.slug} href={`/pro/${trade.slug}`} className="home-trade">
                <strong>{trade.label}</strong>
                <span>{getAudience(trade.slug)?.proLead}</span>
                <em>Voir les demandes</em>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="home-section">
        <h2>Vous cherchez un devis ?</h2>
        <p className="sub">Les pages devis s&apos;adressent aux particuliers. L&apos;estimation y est gratuite, puis jusqu&apos;à 5 devis de professionnels sélectionnés.</p>
        <p className="sub"><Link href="/#metiers">Demander une estimation</Link></p>
      </section>
      <SiteFooter />
    </div>
  );
}
