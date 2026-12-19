import { redirect } from "next/navigation";

export default function ProInscriptionRedirect({
  searchParams,
}: {
  searchParams: { activite?: string };
}) {
  const query = searchParams.activite ? `?activite=${encodeURIComponent(searchParams.activite)}` : "";
  redirect(`/acces-pro${query}`);
}
