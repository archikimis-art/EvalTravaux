import Link from "next/link";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";

export default function ArtisanNotFound() {
  return (
    <div className="home">
      <SiteHeader />
      <main className="home-section">
        <h1>Vitrine non publiée</h1>
        <p className="sub">Ce professionnel n&apos;est pas publié.</p>
        <p className="sub"><Link href="/artisans">Retour aux artisans</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
