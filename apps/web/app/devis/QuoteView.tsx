import Link from "next/link";
import { TRADES, type TradeProfile } from "../../config/trades";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { AdSlot } from "../components/AdSlot";
import { DevisFormWithEstimate } from "./DevisFormWithEstimate";
import { ObservedPrices } from "./ObservedPrices";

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
            <p>Ces montants situent un {trade.label.toLowerCase()}{cityLabel ? ` à ${cityLabel}` : ""}. Quand une source officielle donne un prix, il suit vos quantités et l&apos;indice Insee IPEA.</p>
            <p>{trade.slug === "renovation"
              ? "Source : SDES, enquête Trelo, travaux 2022-2023. Coûts déclarés par les propriétaires de maisons. Ce ne sont pas des prix au mètre carré."
              : trade.prices.some((band) => band.range.includes("€"))
                ? "Source : ADEME, étude des prix de la rénovation énergétique, 2018. Fourchette où se situe la moitié des chantiers observés, hors taxe, hors travaux induits, actualisée avec l'indice Insee IPEA."
                : trade.slug === "macon"
                  ? "L'ADEME, le SDES et l'Insee ne publient pas de prix de maçonnerie. Aucun montant n'est donc affiché. Les dimensions saisies à l'étape Chantier partent avec la demande : les artisans chiffrent chaque poste."
                  : "L'ADEME, le SDES et l'Insee ne publient pas de prix pour ce métier. L'Insee ne donne qu'un indice. Aucun montant n'est donc affiché."}</p>
            <p>Dix devis d&apos;artisans au moins, pour la même prestation et le même trimestre déjà clos, font apparaître une fourchette « observation EvalTravaux ». Un prix officiel reste affiché tel quel.</p>
            <p><Link href={`/artisans?metier=${trade.slug}`}>Professionnels {trade.label.toLowerCase()} sélectionnés</Link></p>
            <ObservedPrices slug={trade.slug} prices={trade.prices} />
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
