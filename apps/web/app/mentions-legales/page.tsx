import { LegalPage, LegalSection } from "../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
  description: "Mentions légales du site EvalTravaux.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales">
      <LegalSection title="Version bêta">
        <p>
          Le site est publié en <strong>version bêta</strong> : service en cours d&apos;amélioration,
          susceptible d&apos;évolutions et d&apos;interruptions ponctuelles.
        </p>
      </LegalSection>

      <LegalSection title="Éditeur du site">
        <p>
          Le site {LEGAL.siteUrl.replace("https://", "")} est édité par {LEGAL.publisherName}.
        </p>
        <p>Adresse : {LEGAL.publisherAddress}</p>
        <p>SIREN / SIRET : {LEGAL.siren}</p>
        <p>
          Contact : <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
        </p>
        <p>
          Les mentions d&apos;identité (forme juridique, capital, RCS, adresse complète) doivent être
          complétées dès l&apos;immatriculation de la structure éditrice.
        </p>
      </LegalSection>

      <LegalSection title="Directeur de la publication">
        <p>{LEGAL.publicationDirector}</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          {LEGAL.hostName}
          <br />
          {LEGAL.hostAddress}
          <br />
          Site : {LEGAL.hostWebsite}
        </p>
      </LegalSection>

      <LegalSection title="Publicité">
        <p>
          Les annonces sont diffusées par Google AdSense. Elles ne s&apos;affichent qu&apos;après votre
          accord. La recette publicitaire revient à l&apos;éditeur.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          L&apos;ensemble du contenu de ce site (textes, images, logos, marques) est protégé par le
          droit d&apos;auteur et appartient à {LEGAL.siteName}, sauf mention contraire. Toute
          reproduction non autorisée est interdite.
        </p>
      </LegalSection>

      <LegalSection title="Documents associés">
        <p>
          L&apos;utilisation du site est également régie par les Conditions Générales
          d&apos;Utilisation (CGU), les Conditions Générales de Vente (CGV) pour les services payants
          destinés aux professionnels, la politique de confidentialité et la politique cookies.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
