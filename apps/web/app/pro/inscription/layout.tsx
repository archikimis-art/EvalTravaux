import type { Metadata } from "next";

const TITLE = "Inscription des artisans et des entreprises";
const DESCRIPTION =
  "Créez l'espace de votre entreprise du bâtiment. Vous lisez les demandes de votre métier et vous choisissez d'y répondre. L'inscription est ouverte.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pro/inscription" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/pro/inscription" },
};

export default function ProInscriptionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
