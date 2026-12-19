import type { Metadata } from "next";
import { AccesProForm } from "./AccesProForm";

export const metadata: Metadata = {
  title: "Accès Pro — inscription artisans",
  description:
    "Inscrivez votre entreprise du bâtiment. Dossier examiné avant publication. Recevez des demandes de devis de votre métier.",
  alternates: { canonical: "/acces-pro" },
};

export default function AccesProPage() {
  return <AccesProForm />;
}
