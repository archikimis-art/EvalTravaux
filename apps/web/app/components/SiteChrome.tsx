import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="home-header">
      <div className="home-header-inner">
        <Link href="/" className="home-brand">
          Eval<em>Travaux</em>
        </Link>
        <nav className="home-nav">
          <Link className="home-link" href="/#metiers">
            Métiers
          </Link>
          <Link className="home-link" href="/login">
            Connexion
          </Link>
          <Link className="home-btn" href="/pro/inscription">
            Espace artisan
          </Link>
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
          <Link href="/contact">Contact</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/politique-confidentialite">Confidentialité</Link>
        </nav>
        <p>© {new Date().getFullYear()} EvalTravaux</p>
      </div>
    </footer>
  );
}
