import Link from "next/link";
import { TRADES, type TradeProfile } from "../../config/trades";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { DevisFormWithEstimate } from "./DevisFormWithEstimate";

type Props = {
  trade: TradeProfile;
  cityLabel?: string;
};

export function QuoteView({ trade, cityLabel }: Props) {
  const place = cityLabel || "votre ville";
  const title = cityLabel ? `Devis ${trade.label.toLowerCase()} à ${cityLabel}` : `Devis ${trade.label.toLowerCase()}`;
  const others = TRADES.filter((item) => item.slug !== trade.slug).slice(0, 6);

  return (
    <div className="home">
      <SiteHeader />
      <section className="quote-hero">
        <div className="quote-wrap">
          <p className="quote-crumb">
            <Link href="/">Accueil</Link>
            <span>/</span>
            <Link href={`/devis/${trade.slug}`}>{trade.label}</Link>
            {cityLabel && (
              <>
                <span>/</span>
                {cityLabel}
              </>
            )}
          </p>
          <h1>{title}</h1>
          <p>{trade.short} Décrivez le chantier{cityLabel ? ` à ${cityLabel}` : ""}, puis envoyez la demande.</p>
        </div>
      </section>

      <div className="quote-wrap quote-layout">
        <DevisFormWithEstimate
          tradeLabel={trade.label}
          cityLabel={cityLabel ?? ""}
          defaultCity={cityLabel ?? ""}
          workTypes={trade.workTypes}
        />

        <aside className="quote-side">
          <section className="quote-card">
            <h2>Ordres de grandeur</h2>
            <p>Repères pour {trade.label.toLowerCase()}{cityLabel ? ` à ${cityLabel}` : ""}. Le prix réel dépend de l&apos;accès, des matériaux et de l&apos;état du bien.</p>
            <ul className="quote-prices">
              {trade.prices.map((band) => (
                <li key={band.label}>
                  <span>{band.label}</span>
                  <strong>{band.range}</strong>
                </li>
              ))}
            </ul>
          </section>

          <section className="quote-card">
            <h2>À préparer</h2>
            <ol>
              {trade.prepare.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>

          <section className="quote-card">
            <h2>Questions fréquentes</h2>
            <details open>
              <summary>C&apos;est gratuit ?</summary>
              <p>Oui pour le particulier. L&apos;artisan répond s&apos;il peut prendre le chantier.</p>
            </details>
            <details>
              <summary>Combien de devis ?</summary>
              <p>La demande vise jusqu&apos;à cinq artisans du métier, autour de {place}.</p>
            </details>
            <details>
              <summary>L&apos;estimation est-elle un devis ?</summary>
              <p>Non. C&apos;est une fourchette. Seul l&apos;artisan engage un prix.</p>
            </details>
          </section>
        </aside>
      </div>

      <section className="quote-wrap quote-others">
        <h2>Autres métiers{cityLabel ? ` à ${cityLabel}` : ""}</h2>
        <div>
          {others.map((item) => (
            <Link key={item.slug} href={cityLabel ? `/devis/${item.slug}/${cityLabel.toLowerCase()}` : `/devis/${item.slug}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
