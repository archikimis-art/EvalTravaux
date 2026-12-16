import type { Metadata } from "next";
import { DashboardClient } from "./DashboardClient";

export const metadata: Metadata = {
  title: "Espace artisan",
  robots: { index: false, follow: false },
};

type Props = {
  params: {
    professionalId: string;
  };
};

export default function ProfessionalDashboardPage({ params }: Props) {
  return <DashboardClient professionalId={params.professionalId} />;
}
