import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import { formatDay, getRecord, RGE_SOURCE, toPublic } from "../../../lib/showcase";
import { TRADES } from "../../../config/trades";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = /^[a-zA-Z0-9_-]{8,40}$/.test(params.id) ? await getRecord(params.id) : null;
  const pub = record ? toPublic(record) : null;
  return { title: pub ? pub.companyName : "Professionnel", robots: { index: Boolean(pub), follow: Boolean(pub) } };
}

export default async function ArtisanPage({ params }: Props) {
  if (!/^[a-zA-Z0-9_-]{8,40}$/.test(params.id)) notFound();
  const record = await getRecord(params.id);
  const artisan = record ? toPublic(record) : null;
  if (!artisan) notFound();
  const trade = TRADES.find((item) => item.slug === artisan.trade)?.label ?? artisan.trade;

  return (
    <div className="home">
      <SiteHeader />
      <main className="dash artisan-profile">
        <p className="crumb"><Link href="/artisans">Artisans</Link> / {artisan.companyName}</p>
        <header className="dash-head">
          <div>
            <h1>{artisan.companyName}</h1>
            <p>{trade} · {artisan.city}</p>
          </div>
          {artisan.website && <a className="home-btn" href={artisan.website} target="_blank" rel="noreferrer">Site de l&apos;entreprise</a>}
        </header>

        {artisan.kbis && (
          <section className="quote-card">
            <h2>Extrait Kbis</h2>
            <p>Document déposé par l&apos;entreprise, émis le {formatDay(artisan.kbis.issuedAt)}.</p>
            <p><a href={artisan.kbis.documentUrl} target="_blank" rel="noreferrer">Voir l&apos;extrait Kbis</a></p>
          </section>
        )}

        <section className="quote-card">
          <h2>Attestations</h2>
          <p>Documents déposés par l&apos;entreprise.</p>
          <ul className="proof-list">
            {artisan.insurances.map((item) => (
              <li key={item.kind}>
                <span className="badge badge-ok">{item.label} jusqu&apos;au {formatDay(item.expiresAt)}</span>
                <strong>{item.insurer}</strong>
                <a href={item.documentUrl} target="_blank" rel="noreferrer">Voir l&apos;attestation</a>
              </li>
            ))}
          </ul>
        </section>

        {artisan.qualifications.length > 0 && (
          <section className="quote-card">
            <h2>Qualifications</h2>
            <ul className="proof-list">
              {artisan.qualifications.map((item) => (
                <li key={`${item.code}-${item.label}-${item.domain ?? ""}`}>
                  <span className={item.confirmed ? "badge badge-qual" : "badge"}>{item.confirmed ? "Confirmée ADEME" : "Déclarée"}</span>
                  <strong>{item.confirmed ? `RGE · ${item.domain}` : item.label}</strong>
                  <span>En cours jusqu&apos;au {formatDay(item.expiresAt)}</span>
                  {item.url && <a href={item.url} target="_blank" rel="noreferrer">{item.confirmed ? "Fiche de l'annuaire" : "Justificatif"}</a>}
                </li>
              ))}
            </ul>
            <p>Les badges RGE sont relus sur <a href={RGE_SOURCE} target="_blank" rel="noreferrer">l&apos;annuaire ADEME</a>. Les autres qualifications affichent la date de fin fournie par l&apos;artisan.</p>
          </section>
        )}

        {artisan.works.length > 0 && (
          <section className="quote-card">
            <h2>Chantiers réalisés</h2>
            <div className="work-list">
              {artisan.works.map((work) => (
                <article key={`${work.title}-${work.year}`}>
                  <strong>{work.title}</strong>
                  <span>{work.city} · {work.year}</span>
                  <p>{work.summary}</p>
                  {work.url && <a href={work.url} target="_blank" rel="noreferrer">Voir le chantier</a>}
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
