import { LegalPage, LegalSection } from "../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/politique-confidentialite" },
  description: "Politique de confidentialité et protection des données personnelles sur EvalTravaux.",
};

export default function PolitiqueConfidentialitePage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>Dernière mise à jour : 16 décembre 2026.</p>

      <LegalSection title="1. Responsable du traitement">
        <p>
          {LEGAL.publisherName} — <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>.
          Les mentions d&apos;identité complètes figurent dans les{" "}
          <a href="/mentions-legales">mentions légales</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. Données collectées">
        <p>
          <strong>Demandes de devis (particuliers)</strong> : nom, prénom, e-mail, téléphone, adresse
          du chantier (rue, code postal, ville), description des travaux, métier, budget indicatif.
        </p>
        <p>
          <strong>Comptes professionnels</strong> : e-mail, mot de passe (hashé), raison sociale,
          métier, ville, documents et informations de vitrine fournis volontairement.
        </p>
        <p>
          <strong>Observatoire des prix</strong> : avec accord de l&apos;artisan, une ligne de devis
          (prestation, unité, quantité, montant HT, date, département). Pas de nom de client ni
          d&apos;adresse de chantier.
        </p>
        <p>
          <strong>Publicité</strong> : si vous acceptez les annonces, Google AdSense peut déposer des
          cookies (voir <a href="/cookies">politique cookies</a>).
        </p>
        <p>
          <strong>Technique</strong> : journaux serveur usuels (adresse IP, horodatage) pour sécurité
          et diagnostic.
        </p>
      </LegalSection>

      <LegalSection title="3. Finalités et bases légales">
        <p>
          Mise en relation particulier / professionnel : exécution de mesures précontractuelles /
          intérêt légitime à fournir le service demandé.
        </p>
        <p>Gestion du compte professionnel : exécution du contrat (CGU / CGV).</p>
        <p>Observatoire : consentement de l&apos;artisan.</p>
        <p>Publicité personnalisée / mesure d&apos;annonces : consentement.</p>
        <p>Alerte interne à l&apos;équipe EvalTravaux lors d&apos;une nouvelle demande : intérêt légitime à exploiter et sécuriser le service.</p>
        <p>Obligations légales (facturation, conservation minimale) le cas échéant.</p>
      </LegalSection>

      <LegalSection title="4. Destinataires">
        <p>
          Les coordonnées d&apos;une demande sont transmises aux professionnels sélectionnés pour y
          répondre. Les sous-traitants techniques (hébergeur Render, paiement Stripe, messagerie SMTP
          le cas échéant, Google AdSense si consentement) traitent des données pour notre compte ou
          selon leurs propres politiques lorsqu&apos;ils agissent en responsables conjoints /
          indépendants.
        </p>
      </LegalSection>

      <LegalSection title="5. Transferts hors UE">
        <p>
          L&apos;hébergeur Render et certains outils (Google, Stripe) peuvent impliquer des traitements
          hors Union européenne. Des garanties appropriées (clauses types, dispositifs reconnus) sont
          recherchées auprès de ces prestataires.
        </p>
      </LegalSection>

      <LegalSection title="6. Durées de conservation">
        <p>
          Demandes de devis : conservées le temps nécessaire au traitement de la mise en relation,
          puis archivées ou supprimées selon les besoins d&apos;exercice des droits et de preuve
          (ordre de grandeur : jusqu&apos;à 3 ans d&apos;inactivité, sauf obligation plus longue).
        </p>
        <p>Comptes professionnels : durée de vie du compte + délais légaux après clôture.</p>
        <p>Lignes d&apos;observatoire : jusqu&apos;à suppression par l&apos;artisan ou fin d&apos;utilité statistique.</p>
        <p>Choix cookies : tant que stocké dans votre navigateur.</p>
      </LegalSection>

      <LegalSection title="7. Vos droits (RGPD)">
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement,
          d&apos;opposition, de limitation, de portabilité lorsque applicable, et du droit de retirer
          un consentement (cookies, observatoire, newsletters éventuelles).
        </p>
        <p>
          Pour les exercer : <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>. Vous
          pouvez aussi introduire une réclamation auprès de la CNIL (
          <a href="https://www.cnil.fr">www.cnil.fr</a>).
        </p>
      </LegalSection>

      <LegalSection title="8. Sécurité">
        <p>
          Mesures raisonnables : HTTPS, mots de passe hashés, accès admin réservé aux comptes
          autorisés. Aucun système n&apos;est infaillible ; signalez tout incident à{" "}
          {LEGAL.contactEmail}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
