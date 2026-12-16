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
          <span className="home-beta" title="Version de test publique">
            Bêta
          </span>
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
          <Link className="home-nav-muted" href="/pro/inscription">
            Accès Pro
          </Link>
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
        <strong>
          EvalTravaux <span className="home-beta home-beta-footer">Bêta</span>
        </strong>
        <nav>
          <Link href="/artisans">Artisans sélectionnés</Link>
          <Link href="/pro/inscription">Accès Pro</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/cgu">CGU</Link>
          <Link href="/cgv">CGV</Link>
          <Link href="/politique-confidentialite">Confidentialité</Link>
          <Link href="/cookies">Cookies</Link>
        </nav>
        <p>© {new Date().getFullYear()} EvalTravaux — version bêta</p>
      </div>
    </footer>
  );
}
