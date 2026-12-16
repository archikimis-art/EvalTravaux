/** Adresse publique du site. Le domaine www sert de lien canonique. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.evaltravaux.fr").replace(/\/$/, "");

export const SITE_NAME = "EvalTravaux";

export const SITE_DESCRIPTION =
  "Une estimation gratuite de vos travaux, établie à partir de vos données. Ensuite, jusqu'à 5 devis gratuits d'artisans et de professionnels sélectionnés.";
