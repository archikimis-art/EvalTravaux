import Link from "next/link";

export function AdSlot() {
  return (
    <aside className="ad-slot" aria-label="Publicité">
      <span>Publicité</span>
      <p>Emplacement proposé aux entreprises du bâtiment et à leurs fournisseurs. Aucune régie publicitaire n&apos;est branchée : la réservation se fait en direct.</p>
      <Link href="/contact">Réserver cet espace</Link>
    </aside>
  );
}
