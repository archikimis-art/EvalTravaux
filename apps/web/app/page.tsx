import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import { HomeStart } from "./HomeStart";
import { AdSlot } from "./components/AdSlot";
import { JsonLd } from "./components/JsonLd";
import { listHighlighted } from "../lib/showcase";
import { TRADES as TRADE_PROFILES } from "../config/trades";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title: "Devis travaux gratuits", description: SITE_DESCRIPTION, url: "/" },
};

export default async function HomePage() {
  const artisans = await listHighlighted();
  return (
    <div className="home">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            email: "contact@evaltravaux.fr",
            description: SITE_DESCRIPTION,
          },
          {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            inLanguage: "fr-FR",
            description: SITE_DESCRIPTION,
          },
        ],
      }} />
      <SiteHeader />

      <section className="home-hero">
        <div className="home-hero-inner">
          <div>
            <p className="home-kicker">Pour vos travaux</p>
            <h1>Évaluez vos travaux et obtenez des devis gratuits.</h1>
            <p className="lead">
              Une estimation gratuite de vos travaux, établie à partir de vos données. Ensuite, jusqu&apos;à 5 devis gratuits d&apos;artisans et de professionnels sélectionnés.
            </p>
            <HomeStart />
            <ul className="home-pills">
              <li>Estimation gratuite</li>
              <li>Jusqu&apos;à 5 devis gratuits</li>
              <li>Sans compte</li>
              <li>Rien n&apos;est signé ici</li>
            </ul>
          </div>
          <div className="home-photo">
            <img src="/images/Photos_travaux2.png" alt="Chantier de rénovation intérieure" />
          </div>
        </div>
      </section>

      <section className="home-section" id="comment-ca-marche">
        <h2>Trois temps, sans engagement</h2>
        <p className="sub">Vous pouvez vous arrêter dès que la fourchette vous suffit.</p>
        <div className="home-steps">
          <article className="home-step">
            <span>1</span>
            <h3>Vous précisez le chantier</h3>
            <p>Salle de bains ou toiture : le formulaire ne pose que les questions de ce métier.</p>
          </article>
          <article className="home-step">
            <span>2</span>
            <h3>Vous situez le budget</h3>
            <p>La fourchette suit la pièce, les mètres ou le nombre de fenêtres. Source citée, indice du métier à jour.</p>
          </article>
          <article className="home-step">
            <span>3</span>
            <h3>Vous demandez les devis</h3>
            <p>Jusqu&apos;à 5, et ils sont gratuits. Votre téléphone ne s&apos;ouvre qu&apos;à un professionnel sélectionné.</p>
          </article>
        </div>
      </section>

      <div className="home-band">
        <section className="home-section">
          <h2>Vous gardez la main</h2>
          <div className="home-promises">
            <article>
              <strong>Jusqu&apos;à 5 devis gratuits</strong>
              <p>L&apos;estimation est gratuite, elle aussi. Rien n&apos;est signé ici.</p>
            </article>
            <article>
              <strong>Des questions de chantier</strong>
              <p>La salle de bains se mesure en pièce. Les fenêtres se comptent une par une.</p>
            </article>
            <article>
              <strong>Votre numéro ne part pas au hasard</strong>
              <p>Vos coordonnées ne s&apos;ouvrent qu&apos;à un professionnel sélectionné.</p>
            </article>
            <article>
              <strong>Le prix engagé vient de lui</strong>
              <p>La fourchette vous situe. Le devis qu&apos;il vous envoie, c&apos;est son prix.</p>
            </article>
          </div>
        </section>
      </div>

      <section className="home-section" id="metiers">
        <h2>Choisissez le chantier</h2>
        <p className="sub">Chaque métier ouvre son formulaire. La fourchette arrive avec vos réponses.</p>
        <div className="home-trades">
          {TRADE_PROFILES.map((trade) => (
            <Link key={trade.slug} href={`/devis/${trade.slug}`} className="home-trade">
              <strong>{trade.label}</strong>
              <span>{trade.short}</span>
              <em>Estimer</em>
            </Link>
          ))}
        </div>
      </section>

      {artisans.length > 0 && (
      <div className="home-band">
      <section className="home-section">
        <h2>Des professionnels sélectionnés</h2>
        <p className="sub">EvalTravaux choisit les artisans publiés. Le badge RGE, quand il est là, vient de l&apos;annuaire ADEME.</p>
        <div className="artisan-grid">
          {artisans.slice(0, 6).map((artisan) => (
            <Link key={artisan.id} href={`/artisans/${artisan.id}`} className="artisan-card">
              <strong>{artisan.companyName}</strong>
              <span>{TRADE_PROFILES.find((item) => item.slug === artisan.trade)?.label ?? artisan.trade} · {artisan.city}</span>
            </Link>
          ))}
        </div>
        <p className="sub"><Link href="/artisans">Voir les artisans</Link> · <Link href="/#demander">Estimation gratuite</Link></p>
      </section>
      </div>
      )}

      <section className="home-section">
        <h2>Vous êtes artisan ou entreprise ?</h2>
        <p className="sub">Les pages ci-dessus s&apos;adressent aux particuliers. De votre côté, vous lisez les demandes de votre métier et vous choisissez les chantiers.</p>
        <p className="sub"><Link href="/pro">Recevoir des demandes de travaux</Link></p>
      </section>

      <section className="home-section">
        <AdSlot />
      </section>

      <SiteFooter />
    </div>
  );
}
