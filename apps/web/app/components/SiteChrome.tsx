import Link from "next/link";
import { BackArrow } from "./BackArrow";

type HeaderProps = {
  audience?: "client" | "artisan";
  ctaHref?: string;
};

export function SiteHeader({ audience = "client", ctaHref }: HeaderProps) {
  const artisan = audience === "artisan";
  return (
    <header className="home-header">
      <div className="home-header-inner">
        <div className="home-brand-row">
          <BackArrow />
          <Link href="/" className="home-brand">
            Eval<em>Travaux</em>
          </Link>
        </div>
        <nav className="home-nav">
          <Link className="home-link" href="/#metiers">
            Métiers
          </Link>
          <Link className="home-link" href="/artisans">
            Artisans
          </Link>
          <Link className="home-link" href="/login">
            Connexion
          </Link>
          {artisan && (
            <Link className="home-nav-muted" href="/pro/inscription">
              Espace artisan
            </Link>
          )}
          {artisan ? (
            <Link className="home-btn home-cta" href={ctaHref ?? "/pro/inscription"}>
              <span>Recevoir des clients</span>
              <small>Demandes de travaux</small>
            </Link>
          ) : (
            <Link className="home-btn home-cta" href={ctaHref ?? "/#demander"}>
              <span>Estimation gratuite</span>
              <small>Jusqu&apos;à 5 devis gratuits</small>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="home-footer">
      <div className="home-footer-inner">
        <strong>EvalTravaux</strong>
        <nav>
          <Link href="/artisans">Artisans sélectionnés</Link>
          <Link href="/pro/inscription">Espace artisan</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/politique-confidentialite">Confidentialité</Link>
        </nav>
        <p>© {new Date().getFullYear()} EvalTravaux</p>
      </div>
    </footer>
  );
}
