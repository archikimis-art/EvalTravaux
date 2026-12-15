import Link from "next/link";
import { TRADES, type TradeProfile } from "../../config/trades";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { AdSlot } from "../components/AdSlot";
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
          <p>Une estimation gratuite de vos travaux{cityLabel ? ` à ${place}` : ""}, établie à partir de vos données. Ensuite, jusqu&apos;à 5 devis gratuits d&apos;artisans et de professionnels sélectionnés.</p>
        </div>
      </section>

      <div className="quote-wrap quote-layout">
        <DevisFormWithEstimate
          tradeLabel={trade.label}
          cityLabel={cityLabel ?? ""}
          defaultCity={cityLabel ?? ""}
          workTypes={trade.workTypes}
          prices={trade.prices}
        />

        <aside className="quote-side">
          <section className="quote-card">
            <h2>Votre repère de prix</h2>
            <p>Ces montants situent un {trade.label.toLowerCase()}{cityLabel ? ` à ${cityLabel}` : ""}. Ils bougent avec vos réponses et l&apos;indice du métier.</p>
            <p>{trade.slug === "electricien"
              ? "Source : maison.fr du 7 novembre 2023, prix hors taxe, index BT47 électricité."
              : "Source : Ootravaux, mis à jour le 15 avril 2026. La page ne précise pas si les montants sont HT ou TTC, donc le formulaire n'ajoute pas une TVA par-dessus."}</p>
            <p><Link href={`/artisans?metier=${trade.slug}`}>Professionnels {trade.label.toLowerCase()} sélectionnés</Link></p>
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
              <p>Oui. L&apos;estimation est gratuite, et les devis aussi. Ils viennent de professionnels sélectionnés.</p>
            </details>
            <details>
              <summary>Combien de devis ?</summary>
              <p>Jusqu&apos;à 5 devis gratuits, auprès de professionnels sélectionnés autour de {place}.</p>
            </details>
            <details>
              <summary>L&apos;estimation est-elle un devis ?</summary>
              <p>Non. C&apos;est une estimation gratuite, une fourchette. Seul l&apos;artisan engage un prix.</p>
            </details>
          </section>
          <AdSlot />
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
