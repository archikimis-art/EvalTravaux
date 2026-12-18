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
          <div className="home-nav-pro">
            <Link className="home-link" href="/login">
              Connexion
            </Link>
            <Link className="home-nav-muted" href="/pro">
              Accès Pro
            </Link>
          </div>
          {artisan ? (
            <Link className="home-btn home-cta" href={ctaHref ?? "/pro/inscription"}>
              <span>Trouver des clients</span>
              <small>Recevoir des demandes de devis</small>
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
        <strong>
          EvalTravaux <span className="home-beta home-beta-footer">Version Bêta</span>
        </strong>
        <nav>
          <Link href="/artisans">Artisans sélectionnés</Link>
          <Link href="/pro">Accès Pro</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/cgu">CGU</Link>
          <Link href="/cgv">CGV</Link>
          <Link href="/politique-confidentialite">Confidentialité</Link>
          <Link href="/cookies">Cookies</Link>
        </nav>
        <p>© {new Date().getFullYear()} EvalTravaux</p>
      </div>
    </footer>
  );
}
