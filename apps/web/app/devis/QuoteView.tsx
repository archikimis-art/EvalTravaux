import Link from "next/link";
import { customerCityLead, deMetier, requireAudience } from "../../config/audiences";
import { SEO_CITIES, cityName } from "../../config/seo";
import { TRADES, type TradeProfile } from "../../config/trades";
import { SITE_NAME, SITE_URL } from "../../lib/site";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { AdSlot } from "../components/AdSlot";
import { JsonLd } from "../components/JsonLd";
import { DevisFormWithEstimate } from "./DevisFormWithEstimate";
import { ObservedPrices } from "./ObservedPrices";

type Props = {
  trade: TradeProfile;
  cityLabel?: string;
  citySlug?: string;
  prefillCity?: string;
};

export function QuoteView({ trade, cityLabel, citySlug, prefillCity }: Props) {
  const place = cityLabel || "votre ville";
  const copy = requireAudience(trade);
  const title = cityLabel ? `Devis ${trade.label.toLowerCase()} à ${cityLabel}` : `Devis ${trade.label.toLowerCase()}`;
  const lead = cityLabel ? customerCityLead(copy, cityLabel) : copy.seekerLead;
  const path = citySlug ? `/devis/${trade.slug}/${citySlug}` : `/devis/${trade.slug}`;
  const others = TRADES.filter((item) => item.slug !== trade.slug).slice(0, 6);
  const faq = [
    { q: "C'est gratuit ?", a: `Oui. L'estimation pour un ${trade.label.toLowerCase()} est gratuite, et les devis aussi. Ils viennent de professionnels sélectionnés.` },
    { q: `Combien de devis ${trade.label.toLowerCase()} ?`, a: `Jusqu'à 5 devis gratuits, auprès de professionnels sélectionnés autour de ${place}.` },
    { q: "L'estimation est-elle un devis ?", a: "Non. C'est une estimation gratuite, une fourchette. Seul le professionnel engage un prix." },
    copy.faq,
  ];

  return (
    <div className="home">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: trade.label, item: `${SITE_URL}/devis/${trade.slug}` },
              ...(cityLabel ? [{ "@type": "ListItem", position: 3, name: cityLabel, item: `${SITE_URL}${path}` }] : []),
            ],
          },
          {
            "@type": "Service",
            name: title,
            serviceType: `Devis ${trade.label.toLowerCase()}`,
            url: `${SITE_URL}${path}`,
            areaServed: cityLabel || "France",
            provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
            description: lead,
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR", description: "Estimation gratuite, puis jusqu'à 5 devis gratuits" },
          },
          {
            "@type": "FAQPage",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ],
      }} />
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
          <p>{lead}</p>
          <p>{copy.seekerDetail}</p>
        </div>
      </section>

      <div className="quote-wrap quote-layout">
        <DevisFormWithEstimate
          tradeLabel={trade.label}
          cityLabel={cityLabel ?? ""}
          defaultCity={cityLabel || prefillCity || ""}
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
              <summary>{faq[0].q}</summary>
              <p>{faq[0].a}</p>
            </details>
            <details>
              <summary>{faq[1].q}</summary>
              <p>{faq[1].a}</p>
            </details>
            <details>
              <summary>{faq[2].q}</summary>
              <p>{faq[2].a}</p>
            </details>
            <details>
              <summary>{faq[3].q}</summary>
              <p>{faq[3].a}</p>
            </details>
          </section>
          <AdSlot />
        </aside>
      </div>

      {!cityLabel && (
        <section className="quote-wrap quote-others">
          <h2>Devis {trade.label.toLowerCase()} par ville</h2>
          <div>
            {SEO_CITIES.map((city) => (
              <Link key={city} href={`/devis/${trade.slug}/${city}`}>{cityName(city)}</Link>
            ))}
          </div>
        </section>
      )}

      <section className="quote-wrap quote-others">
        <h2>Vous exercez ce métier ?</h2>
        <p>Les demandes {deMetier(trade.label)} se lisent depuis l&apos;espace des artisans et des entreprises. Vous choisissez les chantiers auxquels répondre.</p>
        <div>
          <Link href={`/pro/${trade.slug}`}>Recevoir des demandes {deMetier(trade.label)}</Link>
        </div>
      </section>

      <section className="quote-wrap quote-others">
        <h2>Autres métiers{cityLabel ? ` à ${cityLabel}` : ""}</h2>
        <div>
          {others.map((item) => (
            <Link key={item.slug} href={citySlug ? `/devis/${item.slug}/${citySlug}` : `/devis/${item.slug}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
