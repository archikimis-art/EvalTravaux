import Link from "next/link";
import { BackArrow } from "../components/BackArrow";

export const metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/politique-confidentialite" },
  description: "Politique de confidentialité et protection des données personnelles sur EvalTravaux.",
};

export default function PolitiqueConfidentialitePage() {
  return (
    <main style={{ minHeight: "100vh", padding: "120px 24px 80px", maxWidth: 720, margin: "0 auto", fontFamily: "'Poppins', system-ui, sans-serif" }}>
      <div style={{ marginBottom: 32 }}><BackArrow /></div>
      <h1 style={{ fontSize: "2rem", fontWeight: 700, color: "#0f172a", margin: "0 0 32px" }}>Politique de confidentialité</h1>
      <div style={{ color: "#475569", lineHeight: 1.8, fontSize: 15 }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#0f172a", marginTop: 32 }}>Données collectées</h2>
        <p>EvalTravaux collecte les données nécessaires au traitement de vos demandes de devis : nom, email, téléphone, adresse du projet et description des travaux.</p>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#0f172a", marginTop: 32 }}>Utilisation des données</h2>
        <p>Vos données sont utilisées pour mettre en relation votre projet avec des artisans qualifiés et pour vous envoyer des devis.</p>
        <p>Un artisan peut déposer, avec son accord, une ligne de devis pour l&apos;observatoire des prix : prestation, unité, quantité, montant hors taxe, date et département. Le nom du client et l&apos;adresse du chantier ne sont pas enregistrés. L&apos;identifiant du compte sert à éviter les doublons et à supprimer la ligne. Seule une fourchette est publiée, à partir de dix artisans distincts sur un trimestre clos.</p>
        <p>Si vous acceptez les annonces, Google AdSense dépose des cookies pour mesurer leur affichage et rémunérer le site. Si vous refusez, aucun script Google n&apos;est chargé. Détail : <a href="https://policies.google.com/technologies/ads">politique Google sur les technologies publicitaires</a>.</p>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#0f172a", marginTop: 32 }}>Vos droits</h2>
        <p>Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données. Contactez-nous à contact@evaltravaux.fr.</p>
      </div>
      <Link href="/" style={{ display: "inline-block", background: "#ff8c00", color: "#fff", padding: "14px 28px", borderRadius: 8, fontWeight: 600, textDecoration: "none", marginTop: 40 }}>
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
