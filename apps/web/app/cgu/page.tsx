import { LegalPage, LegalSection } from "../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = {
  title: "Conditions Générales d'Utilisation",
  alternates: { canonical: "/cgu" },
  description: "Conditions générales d'utilisation du site EvalTravaux.",
};

export default function CguPage() {
  return (
    <LegalPage title="Conditions Générales d'Utilisation">
      <p>Dernière mise à jour : 16 décembre 2026.</p>

      <LegalSection title="Version bêta">
        <p>
          Le site {LEGAL.siteName} est actuellement proposé en <strong>version bêta</strong>. Des
          fonctionnalités peuvent évoluer, être temporairement indisponibles ou comporter des
          imperfections. En continuant à utiliser le service, vous acceptez ce caractère
          expérimental.
        </p>
      </LegalSection>

      <LegalSection title="1. Objet">
        <p>
          Les présentes CGU définissent les conditions d&apos;accès et d&apos;utilisation du site{" "}
          {LEGAL.siteName} ({LEGAL.siteUrl}), plateforme de mise en relation entre particuliers
          souhaitant obtenir une estimation et des devis de travaux, et des artisans /
          professionnels sélectionnés.
        </p>
      </LegalSection>

      <LegalSection title="2. Acceptation">
        <p>
          L&apos;utilisation du site vaut acceptation des présentes CGU. L&apos;inscription d&apos;un
          professionnel suppose l&apos;acceptation expresse des CGU via la case dédiée.
        </p>
      </LegalSection>

      <LegalSection title="3. Services proposés">
        <p>
          {LEGAL.siteName} propose notamment : une estimation indicative de budget ; la transmission
          d&apos;une demande de devis à des professionnels ; un espace professionnel pour recevoir et
          traiter des demandes ; une vitrine artisan ; un observatoire de fourchettes de prix alimenté
          par des dépôts volontaires d&apos;artisans.
        </p>
        <p>
          L&apos;estimation affichée n&apos;est pas un devis. Seul le professionnel engage un prix
          dans le devis qu&apos;il émet.
        </p>
      </LegalSection>

      <LegalSection title="4. Comptes et accès">
        <p>
          Les particuliers peuvent déposer une demande sans créer de compte. Les professionnels
          créent un compte dédié. Ils sont responsables de la confidentialité de leurs identifiants
          et de l&apos;exactitude des informations fournies (notamment Kbis et assurances).
        </p>
      </LegalSection>

      <LegalSection title="5. Obligations des utilisateurs">
        <p>
          Les utilisateurs s&apos;engagent à fournir des informations exactes, à ne pas détourner le
          service (spam, harcèlement, collecte abusive de données), et à respecter la législation
          applicable aux travaux et à la protection des données.
        </p>
      </LegalSection>

      <LegalSection title="6. Rôle de la plateforme">
        <p>
          {LEGAL.siteName} est un intermédiaire technique de mise en relation. Elle n&apos;est pas
          partie au contrat de travaux conclu entre le particulier et l&apos;artisan. Elle ne
          garantit ni l&apos;exécution des travaux, ni le contenu des devis émis par les
          professionnels.
        </p>
      </LegalSection>

      <LegalSection title="7. Propriété intellectuelle">
        <p>
          Les éléments du site restent la propriété de {LEGAL.siteName}. Les contenus déposés par les
          utilisateurs (avis, photos de vitrine, lignes d&apos;observatoire) restent leur
          responsabilité ; ils concèdent à {LEGAL.siteName} une licence non exclusive pour les
          afficher dans le cadre du service.
        </p>
      </LegalSection>

      <LegalSection title="8. Responsabilité">
        <p>
          Dans les limites autorisées par la loi, {LEGAL.siteName} ne saurait être tenue responsable
          des dommages indirects, pertes de chance ou litiges entre particuliers et professionnels.
          Le service est fourni en l&apos;état ; des interruptions techniques restent possibles.
        </p>
      </LegalSection>

      <LegalSection title="9. Données personnelles">
        <p>
          Le traitement des données est décrit dans la{" "}
          <a href="/politique-confidentialite">politique de confidentialité</a> et la{" "}
          <a href="/cookies">politique cookies</a>.
        </p>
      </LegalSection>

      <LegalSection title="10. Droit applicable">
        <p>
          Les présentes CGU sont soumises au droit français. En cas de litige, et à défaut
          d&apos;accord amiable, les tribunaux français compétents seront saisis.
        </p>
      </LegalSection>

      <LegalSection title="11. Contact">
        <p>
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
