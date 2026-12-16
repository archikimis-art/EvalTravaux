import { LegalPage, LegalSection } from "../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = {
  title: "Politique cookies",
  alternates: { canonical: "/cookies" },
  description: "Politique cookies du site EvalTravaux.",
};

export default function CookiesPage() {
  return (
    <LegalPage title="Politique cookies">
      <p>Dernière mise à jour : 16 décembre 2026.</p>

      <LegalSection title="1. Qu'est-ce qu'un cookie ?">
        <p>
          Un cookie est un petit fichier déposé sur votre terminal lors de la visite d&apos;un site.
          Il permet de mémoriser des informations relatives à votre navigation.
        </p>
      </LegalSection>

      <LegalSection title="2. Cookies utilisés sur EvalTravaux">
        <p>
          <strong>Essentiels / techniques</strong> : nécessaires au fonctionnement (session,
          sécurité, mémorisation de votre choix publicitaire). Ils ne requièrent pas de consentement
          lorsqu&apos;ils sont strictement nécessaires.
        </p>
        <p>
          <strong>Publicitaires (Google AdSense)</strong> : uniquement si vous cliquez sur
          « Accepter » dans le bandeau. Ils mesurent l&apos;affichage des annonces et permettent la
          rémunération du site. Si vous refusez, aucun script Google Ads n&apos;est chargé.
        </p>
      </LegalSection>

      <LegalSection title="3. Gestion de votre choix">
        <p>
          Votre choix (acceptation ou refus) est enregistré localement dans votre navigateur. Vous
          pouvez l&apos;effacer en vidant les données du site, puis recharger la page pour
          réafficher le bandeau.
        </p>
        <p>
          Vous pouvez aussi paramétrer votre navigateur pour bloquer les cookies tiers. Le détail
          des technologies Google est disponible ici :{" "}
          <a href="https://policies.google.com/technologies/ads">
            politique Google sur les technologies publicitaires
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="4. Durée">
        <p>
          Le choix publicitaire est conservé dans le navigateur jusqu&apos;à suppression manuelle ou
          expiration selon les réglages du terminal. Les cookies publicitaires Google suivent les
          durées fixées par Google.
        </p>
      </LegalSection>

      <LegalSection title="5. Contact">
        <p>
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> — voir aussi la{" "}
          <a href="/politique-confidentialite">politique de confidentialité</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
