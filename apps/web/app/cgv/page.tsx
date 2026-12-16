import { LegalPage, LegalSection } from "../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = {
  title: "Conditions Générales de Vente",
  alternates: { canonical: "/cgv" },
  description: "Conditions générales de vente des services payants EvalTravaux destinés aux professionnels.",
};

export default function CgvPage() {
  return (
    <LegalPage title="Conditions Générales de Vente">
      <p>Dernière mise à jour : 16 décembre 2026.</p>

      <LegalSection title="1. Objet">
        <p>
          Les présentes CGV s&apos;appliquent aux prestations payantes proposées par {LEGAL.siteName}
          aux professionnels (artisans et entreprises du bâtiment) : packs de crédits pour ouvrir des
          demandes de devis, et tout autre service payant clairement indiqué sur le site.
        </p>
        <p>
          Les particuliers utilisent l&apos;estimation et la demande de devis gratuitement : aucune
          CGV de vente ne leur est applicable pour ces usages.
        </p>
      </LegalSection>

      <LegalSection title="2. Prestataire">
        <p>
          Vendeur : {LEGAL.publisherName} — contact{" "}
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>. Les mentions
          d&apos;identité détaillées figurent dans les{" "}
          <a href="/mentions-legales">mentions légales</a>.
        </p>
      </LegalSection>

      <LegalSection title="3. Description des services payants">
        <p>
          Les crédits permettent d&apos;ouvrir une demande transmise par un particulier (accès aux
          coordonnées selon les règles affichées dans l&apos;espace professionnel). Les tarifs, le
          nombre de crédits et la durée de validité éventuelle sont indiqués avant paiement.
        </p>
        <p>
          Pendant la phase de démarrage, l&apos;ouverture de demandes peut être gratuite jusqu&apos;à
          un seuil d&apos;artisans publiés ; les packs de crédits sont alors proposés ensuite. Le site
          se finance aussi par la publicité.
        </p>
      </LegalSection>

      <LegalSection title="4. Commande et paiement">
        <p>
          Le paiement est réalisé en ligne via le prestataire de paiement Stripe. La commande est
          considérée comme formée après confirmation du paiement. Un reçu ou une facture peut être
          mis à disposition selon les moyens techniques en place.
        </p>
      </LegalSection>

      <LegalSection title="5. Prix">
        <p>
          Les prix sont indiqués en euros, toutes taxes comprises lorsqu&apos;applicable, sur la page
          de commande. {LEGAL.siteName} peut modifier ses tarifs ; le prix applicable est celui
          affiché au moment du paiement.
        </p>
      </LegalSection>

      <LegalSection title="6. Exécution et consommation des crédits">
        <p>
          Les crédits sont crédités sur le compte professionnel après paiement réussi. Leur
          consommation intervient lors de l&apos;ouverture d&apos;une demande selon les règles du
          tableau de bord.
        </p>
      </LegalSection>

      <LegalSection title="7. Droit de rétractation">
        <p>
          Conformément à l&apos;article L221-28 du Code de la consommation, le droit de rétractation
          peut ne pas s&apos;appliquer aux contenus numériques fournis sans support matériel dont
          l&apos;exécution a commencé avec l&apos;accord préalable exprès du professionnel et sa
          renonciation à ce droit. Lorsque les crédits ont été délivrés et sont utilisables
          immédiatement après paiement, le professionnel reconnaît cette fourniture anticipée.
        </p>
      </LegalSection>

      <LegalSection title="8. Remboursements">
        <p>
          En cas d&apos;échec technique imputable à {LEGAL.siteName} empêchant l&apos;usage des
          crédits achetés, un avoir ou un remboursement pourra être proposé après examen de la
          demande écrite adressée à {LEGAL.contactEmail}.
        </p>
      </LegalSection>

      <LegalSection title="9. Responsabilité">
        <p>
          {LEGAL.siteName} ne garantit pas qu&apos;une demande aboutira à un chantier signé. La
          qualité des échanges et des devis relève des professionnels.
        </p>
      </LegalSection>

      <LegalSection title="10. Droit applicable">
        <p>Droit français. Litiges : recherche d&apos;une solution amiable puis tribunaux français compétents.</p>
      </LegalSection>
    </LegalPage>
  );
}
