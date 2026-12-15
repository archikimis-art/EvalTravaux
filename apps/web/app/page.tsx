import Link from "next/link";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import { HomeStart } from "./HomeStart";

const TRADES = [
  { slug: "plombier", label: "Plomberie", detail: "Fuite, chauffe-eau, salle de bains" },
  { slug: "electricien", label: "Électricité", detail: "Tableau, prises, mise aux normes" },
  { slug: "renovation", label: "Rénovation", detail: "Appartement ou maison" },
  { slug: "peintre", label: "Peinture", detail: "Murs, plafonds, boiseries" },
  { slug: "couvreur", label: "Toiture", detail: "Tuiles, étanchéité, gouttières" },
  { slug: "chauffagiste", label: "Chauffage", detail: "Chaudière, radiateurs, pompe à chaleur" },
  { slug: "menuisier", label: "Menuiserie", detail: "Fenêtres, portes, agencement" },
  { slug: "macon", label: "Maçonnerie", detail: "Murs, ouvertures, dalles" },
];

export default function HomePage() {
  return (
    <div className="home">
      <SiteHeader />

      <section className="home-hero">
        <div className="home-hero-inner">
          <div>
            <h1>Comparez des devis de travaux, pour un chantier précis.</h1>
            <p className="lead">
              Choisissez le métier et la ville. Décrivez le chantier. Vous obtenez une estimation indicative, puis votre demande part vers des artisans de cette zone.
            </p>
            <HomeStart />
            <p className="home-checks">Gratuit pour le particulier. L&apos;estimation n&apos;est pas un devis signé.</p>
          </div>
          <div className="home-photo">
            <img src="/images/Photos_travaux2.png" alt="Chantier de rénovation intérieure" />
          </div>
        </div>
      </section>

      <section className="home-section" id="comment-ca-marche">
        <h2>Comment ça marche</h2>
        <p className="sub">Trois étapes, sans compte pour commencer.</p>
        <div className="home-steps">
          <article className="home-step">
            <span>1</span>
            <h3>Le chantier</h3>
            <p>Métier, ville, surface et une description de l&apos;existant et du résultat voulu.</p>
          </article>
          <article className="home-step">
            <span>2</span>
            <h3>L&apos;estimation</h3>
            <p>Une fourchette indicative, poste par poste, pour savoir à quoi vous attendre.</p>
          </article>
          <article className="home-step">
            <span>3</span>
            <h3>Les devis</h3>
            <p>La demande est transmise à des artisans du métier. Vous comparez leurs offres.</p>
          </article>
        </div>
      </section>

      <section className="home-section" id="metiers">
        <h2>Quels travaux ?</h2>
        <p className="sub">Chaque métier ouvre son propre formulaire.</p>
        <div className="home-trades">
          {TRADES.map((trade) => (
            <Link key={trade.slug} href={`/devis/${trade.slug}`} className="home-trade">
              <strong>{trade.label}</strong>
              <span>{trade.detail}</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
