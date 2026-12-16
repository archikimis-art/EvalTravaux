export type PriceBand = { label: string; range: string };
export type TradeProfile = {
  slug: string;
  label: string;
  short: string;
  workTypes: string[];
  prices: PriceBand[];
  prepare: string[];
};

export const TRADES: TradeProfile[] = [
  {
    slug: "plombier",
    label: "Plombier",
    short: "Dépannage, réseaux, salle de bains ou eau chaude.",
    workTypes: ["Dépannage", "Réseaux d'eau", "Salle de bains", "Chauffe-eau thermodynamique", "Chauffe-eau solaire", "Système solaire combiné"],
    prices: [
      { label: "Dépannage", range: "Non chiffré" },
      { label: "Réseaux d'eau", range: "Non chiffré" },
      { label: "Salle de bains", range: "Non chiffré" },
      { label: "Chauffe-eau thermodynamique", range: "2 549 € – 3 497 € HT" },
      { label: "Chauffe-eau solaire", range: "6 069 € – 8 310 € HT" },
      { label: "Système solaire combiné", range: "12 683 € – 19 766 € HT" },
    ],
    prepare: ["Le symptôme et depuis quand", "Des photos de la fuite ou de l'existant", "L'accès (étage, copropriété, coupure d'eau)"],
  },
  {
    slug: "electricien",
    label: "Électricien",
    short: "Dépannage, tableau ou rénovation du logement.",
    workTypes: ["Dépannage", "Tableau", "Rénovation du logement"],
    prices: [
      { label: "Dépannage", range: "Non chiffré" },
      { label: "Tableau", range: "Non chiffré" },
      { label: "Rénovation du logement", range: "Non chiffré" },
    ],
    prepare: ["La surface au sol et le nombre de pièces", "Logement existant ou installation complète", "Si le logement est occupé pendant les travaux"],
  },
  {
    slug: "renovation",
    label: "Rénovation",
    short: "Coûts médians déclarés pour des travaux énergétiques en maison.",
    workTypes: ["Ensemble des travaux", "Isolation des murs", "Ouvertures", "Chauffage", "Climatisation", "Toiture et combles", "Planchers", "Eau chaude", "Ventilation"],
    prices: [
      { label: "Ensemble des travaux", range: "11 000 € en moyenne" },
      { label: "Isolation des murs", range: "9 000 € médiane" },
      { label: "Ouvertures", range: "7 000 € médiane" },
      { label: "Chauffage", range: "5 500 € médiane" },
      { label: "Climatisation", range: "4 000 € médiane" },
      { label: "Toiture et combles", range: "3 750 € médiane" },
      { label: "Planchers", range: "2 600 € médiane" },
      { label: "Eau chaude", range: "1 600 € médiane" },
      { label: "Ventilation", range: "750 € médiane" },
    ],
    prepare: ["La surface et le nombre de pièces", "Les pièces concernées", "Le niveau de finition voulu"],
  },
  {
    slug: "peintre",
    label: "Peintre",
    short: "Murs, plafonds, papier peint ou portes.",
    workTypes: ["Murs et plafonds", "Papier peint", "Portes"],
    prices: [
      { label: "Murs et plafonds", range: "Non chiffré" },
      { label: "Papier peint", range: "Non chiffré" },
      { label: "Portes", range: "Non chiffré" },
    ],
    prepare: ["La surface des murs et plafonds", "L'état des supports (fissures, papier peint)", "Les teintes déjà choisies, ou non"],
  },
  {
    slug: "macon",
    label: "Maçon",
    short: "Murs, dalles, ouvertures, terrasses et reprises.",
    workTypes: [
      "Mur ou cloison",
      "Dalle ou extension",
      "Chaînage, linteau ou pilier",
      "Ouverture de mur",
      "Démolition de mur",
      "Reprise de mur",
      "Chape de béton",
      "Terrasse ou allée",
      "Clôture ou muret",
      "Enduit de façade",
      "Humidité ou drainage",
    ],
    prices: [
      { label: "Mur ou cloison", range: "Non chiffré" },
      { label: "Dalle ou extension", range: "Non chiffré" },
      { label: "Chaînage, linteau ou pilier", range: "Non chiffré" },
      { label: "Ouverture de mur", range: "Non chiffré" },
      { label: "Démolition de mur", range: "Non chiffré" },
      { label: "Reprise de mur", range: "Non chiffré" },
      { label: "Chape de béton", range: "Non chiffré" },
      { label: "Terrasse ou allée", range: "Non chiffré" },
      { label: "Clôture ou muret", range: "Non chiffré" },
      { label: "Enduit de façade", range: "Non chiffré" },
      { label: "Humidité ou drainage", range: "Non chiffré" },
    ],
    prepare: ["Les dimensions : surface ou longueur", "Mur porteur ou non, si vous le savez", "L'accès du chantier et les gravats"],
  },
  {
    slug: "couvreur",
    label: "Couvreur",
    short: "Fuite, tuiles, étanchéité et gouttières.",
    workTypes: ["Recherche de fuite", "Réfection partielle", "Toiture complète"],
    prices: [
      { label: "Recherche de fuite", range: "Non chiffré" },
      { label: "Réfection partielle", range: "Non chiffré" },
      { label: "Toiture complète", range: "Non chiffré" },
    ],
    prepare: ["Le type de couverture", "L'endroit de la fuite", "Si un échafaudage est déjà en place"],
  },
  {
    slug: "carreleur",
    label: "Carreleur",
    short: "Carrelage et faïence.",
    workTypes: ["Carrelage et faïence"],
    prices: [
      { label: "Carrelage et faïence", range: "Non chiffré" },
    ],
    prepare: ["La surface au sol ou au mur", "Le carrelage est-il déjà choisi", "Faut-il déposer l'ancien"],
  },
  {
    slug: "menuisier",
    label: "Menuisier",
    short: "Fenêtres, portes-fenêtres, portes, parquet ou agencement.",
    workTypes: ["Fenêtres", "Porte-fenêtre", "Portes", "Parquet", "Agencement"],
    prices: [
      { label: "Fenêtres", range: "381 € – 850 € HT / ouverture" },
      { label: "Porte-fenêtre", range: "709 € – 1 519 € HT / ouverture" },
      { label: "Portes", range: "1 438 € – 2 364 € HT / ouverture" },
      { label: "Parquet", range: "Non chiffré" },
      { label: "Agencement", range: "Non chiffré" },
    ],
    prepare: ["Les dimensions approximatives", "Le matériau souhaité", "La pose seule, ou la fourniture aussi"],
  },
  {
    slug: "chauffagiste",
    label: "Chauffagiste",
    short: "Chaudière, poêle ou pompe à chaleur.",
    workTypes: ["Entretien ou dépannage", "Chaudière gaz", "Chaudière bois", "Poêle", "Pompe à chaleur air-eau", "Pompe à chaleur air-air", "Chauffage au sol"],
    prices: [
      { label: "Entretien ou dépannage", range: "Non chiffré" },
      { label: "Chaudière gaz", range: "3 880 € – 6 822 € HT" },
      { label: "Chaudière bois", range: "3 772 € – 6 677 € HT" },
      { label: "Poêle", range: "3 685 € – 5 856 € HT" },
      { label: "Pompe à chaleur air-eau", range: "9 797 € – 14 846 € HT" },
      { label: "Pompe à chaleur air-air", range: "4 699 € – 11 283 € HT" },
      { label: "Chauffage au sol", range: "Non chiffré" },
    ],
    prepare: ["L'énergie actuelle", "La surface à chauffer", "L'âge de l'installation"],
  },
  {
    slug: "serrurier",
    label: "Serrurier",
    short: "Ouverture, cylindre et porte blindée.",
    workTypes: ["Ouverture de porte", "Changement de cylindre", "Porte blindée"],
    prices: [
      { label: "Ouverture de porte", range: "Non chiffré" },
      { label: "Changement de cylindre", range: "Non chiffré" },
      { label: "Porte blindée", range: "Non chiffré" },
    ],
    prepare: ["Le type de porte", "Si vous êtes bloqué dehors maintenant", "Le niveau de sécurité voulu"],
  },
  {
    slug: "plaquiste",
    label: "Plaquiste",
    short: "Isolation intérieure, combles, rampants ou plancher bas.",
    workTypes: ["Isolation des murs par l'intérieur", "Combles perdus", "Rampants", "Plancher bas", "Cloison", "Faux plafond"],
    prices: [
      { label: "Isolation des murs par l'intérieur", range: "42 € – 71 € HT / m²" },
      { label: "Combles perdus", range: "26 € – 57 € HT / m²" },
      { label: "Rampants", range: "48 € – 89 € HT / m²" },
      { label: "Plancher bas", range: "40 € – 60 € HT / m²" },
      { label: "Cloison", range: "Non chiffré" },
      { label: "Faux plafond", range: "Non chiffré" },
    ],
    prepare: ["La surface ou la longueur", "L'isolation souhaitée", "Les pièces concernées"],
  },
  {
    slug: "plâtrier",
    label: "Plâtrier",
    short: "Reprise des fissures et enduit.",
    workTypes: ["Enduit de rebouchage"],
    prices: [
      { label: "Enduit de rebouchage", range: "Non chiffré" },
    ],
    prepare: ["L'état des murs", "La surface à enduire", "Si une peinture suit juste après"],
  },
  {
    slug: "terrassier",
    label: "Terrassier",
    short: "Terrassement, évacuation et accès.",
    workTypes: ["Tranchée", "Terrassement de plateforme", "Évacuation de terre"],
    prices: [
      { label: "Tranchée", range: "Non chiffré" },
      { label: "Terrassement de plateforme", range: "Non chiffré" },
      { label: "Évacuation de terre", range: "Non chiffré" },
    ],
    prepare: ["La surface et la profondeur", "L'accès des engins", "Où évacuer la terre"],
  },
  {
    slug: "paysagiste",
    label: "Paysagiste",
    short: "Pelouse, terrasse végétalisée et abords.",
    workTypes: ["Entretien", "Création de massifs", "Aménagement complet"],
    prices: [
      { label: "Entretien", range: "Non chiffré" },
      { label: "Création de massifs", range: "Non chiffré" },
      { label: "Aménagement complet", range: "Non chiffré" },
    ],
    prepare: ["La surface du jardin", "Ce qui existe déjà", "L'arrosage, oui ou non"],
  },
  {
    slug: "architecte",
    label: "Architecte",
    short: "Étude, permis et suivi d'un projet.",
    workTypes: ["Esquisse", "Permis de construire", "Mission complète"],
    prices: [
      { label: "Esquisse", range: "Non chiffré" },
      { label: "Permis de construire", range: "Non chiffré" },
      { label: "Mission complète", range: "Non chiffré" },
    ],
    prepare: ["Le programme (pièces, surface)", "Le terrain ou le bien", "Si un permis est déjà en cours"],
  },
  {
    slug: "ravalement",
    label: "Ravalement",
    short: "Isolation par l'extérieur, ravalement ou nettoyage.",
    workTypes: ["Isolation par l'extérieur", "Ravalement de façade", "Nettoyage"],
    prices: [
      { label: "Isolation par l'extérieur", range: "111 € – 181 € HT / m²" },
      { label: "Ravalement de façade", range: "Non chiffré" },
      { label: "Nettoyage", range: "Non chiffré" },
    ],
    prepare: ["La surface de façade", "Le nombre d'étages", "Les désordres visibles"],
  },
  {
    slug: "ventilation",
    label: "Ventilation",
    short: "VMC simple flux, hygroréglable ou double flux.",
    workTypes: ["VMC simple flux", "VMC hygro A", "VMC hygro B", "VMC double flux", "Entretien"],
    prices: [
      { label: "VMC simple flux", range: "672 € – 1 193 € HT" },
      { label: "VMC hygro A", range: "803 € – 1 280 € HT" },
      { label: "VMC hygro B", range: "870 € – 1 426 € HT" },
      { label: "VMC double flux", range: "3 508 € – 5 504 € HT" },
      { label: "Entretien", range: "Non chiffré" },
    ],
    prepare: ["Le type de VMC actuel", "Le nombre de pièces humides", "Les traces d'humidité"],
  },
];

const BY_SLUG = new Map(TRADES.map((trade) => [trade.slug, trade]));

export function getTrade(slug: string): TradeProfile | null {
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
}
