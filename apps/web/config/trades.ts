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
    short: "Fuite, chauffe-eau, sanitaires ou salle de bains.",
    workTypes: ["Dépannage", "Remplacement d'équipement", "Salle de bains"],
    prices: [
      { label: "Dépannage", range: "Non chiffré" },
      { label: "Réseaux d'eau", range: "490 € – 2 900 €" },
      { label: "Salle de bains", range: "850 € – 6 500 €" },
    ],
    prepare: ["Le symptôme et depuis quand", "Des photos de la fuite ou de l'existant", "L'accès (étage, copropriété, coupure d'eau)"],
  },
  {
    slug: "electricien",
    label: "Électricien",
    short: "Dépannage, tableau, rénovation ou nouvelle installation.",
    workTypes: ["Dépannage", "Tableau électrique", "Rénovation électrique", "Nouvelle installation"],
    prices: [
      { label: "Dépannage", range: "Non chiffré" },
      { label: "Tableau électrique", range: "800 € – 2 000 €" },
      { label: "Rénovation du logement", range: "120 € – 150 € / m²" },
      { label: "Nouvelle installation", range: "120 € – 150 € / m²" },
    ],
    prepare: ["La surface au sol et le nombre de pièces", "Logement existant ou installation complète", "Si le logement est occupé pendant les travaux"],
  },
  {
    slug: "renovation",
    label: "Rénovation",
    short: "Rafraîchissement, rénovation partielle ou lourde.",
    workTypes: ["Rafraîchissement", "Rénovation partielle", "Rénovation complète"],
    prices: [
      { label: "Rafraîchissement", range: "150 € – 520 € / m²" },
      { label: "Rénovation partielle", range: "250 € – 950 € / m²" },
      { label: "Rénovation lourde", range: "950 € – 1 500 € / m²" },
    ],
    prepare: ["La surface et le nombre de pièces", "Les pièces concernées", "Le niveau de finition voulu"],
  },
  {
    slug: "peintre",
    label: "Peintre",
    short: "Murs, plafonds et boiseries.",
    workTypes: ["Une pièce", "Appartement", "Maison"],
    prices: [
      { label: "Une pièce", range: "15 € – 48 € / m²" },
      { label: "Appartement", range: "15 € – 48 € / m²" },
      { label: "Maison", range: "15 € – 48 € / m²" },
    ],
    prepare: ["La surface des murs et plafonds", "L'état des supports (fissures, papier peint)", "Les teintes déjà choisies, ou non"],
  },
  {
    slug: "macon",
    label: "Maçon",
    short: "Ouvertures, murs, dalles et reprises.",
    workTypes: ["Reprise de mur", "Ouverture", "Dalle ou extension"],
    prices: [
      { label: "Reprise localisée", range: "Non chiffré" },
      { label: "Ouverture de mur", range: "Non chiffré" },
      { label: "Chape de béton", range: "20 € – 38 € / m²" },
    ],
    prepare: ["Un plan ou un croquis simple", "Le mur porteur, si vous le savez", "L'accès du chantier"],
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
    short: "Sols, murs, douche et crédence.",
    workTypes: ["Sol d'une pièce", "Douche", "Plusieurs pièces"],
    prices: [
      { label: "Une pièce", range: "35 € – 240 € / m²" },
      { label: "Douche", range: "35 € – 240 € / m²" },
      { label: "Plusieurs pièces", range: "35 € – 240 € / m²" },
    ],
    prepare: ["La surface au sol ou au mur", "Le carrelage est-il déjà choisi", "Faut-il déposer l'ancien"],
  },
  {
    slug: "menuisier",
    label: "Menuisier",
    short: "Fenêtres, portes et agencement.",
    workTypes: ["Fenêtres", "Portes", "Agencement"],
    prices: [
      { label: "Fenêtres", range: "250 € – 650 € / fenêtre" },
      { label: "Portes", range: "Non chiffré" },
      { label: "Agencement", range: "Non chiffré" },
    ],
    prepare: ["Les dimensions approximatives", "Le matériau souhaité", "La pose seule, ou la fourniture aussi"],
  },
  {
    slug: "chauffagiste",
    label: "Chauffagiste",
    short: "Chaudière, radiateurs ou pompe à chaleur.",
    workTypes: ["Entretien ou dépannage", "Remplacement de chaudière", "Pompe à chaleur"],
    prices: [
      { label: "Entretien", range: "Non chiffré" },
      { label: "Chaudière gaz", range: "2 000 € – 10 000 €" },
      { label: "Pompe à chaleur", range: "6 000 € – 16 000 €" },
    ],
    prepare: ["L'énergie actuelle", "La surface à chauffer", "L'âge de l'installation"],
  },
  {
    slug: "serrurier",
    label: "Serrurier",
    short: "Ouverture, cylindre et porte blindée.",
    workTypes: ["Ouverture de porte", "Changement de cylindre", "Porte blindée"],
    prices: [
      { label: "Ouverture", range: "Non chiffré" },
      { label: "Cylindre", range: "Non chiffré" },
      { label: "Porte blindée", range: "Non chiffré" },
    ],
    prepare: ["Le type de porte", "Si vous êtes bloqué dehors maintenant", "Le niveau de sécurité voulu"],
  },
  {
    slug: "plaquiste",
    label: "Plaquiste",
    short: "Cloisons, plafonds et isolation par l'intérieur.",
    workTypes: ["Cloison", "Faux plafond", "Doublage isolant"],
    prices: [
      { label: "Cloison", range: "Non chiffré" },
      { label: "Faux plafond", range: "Non chiffré" },
      { label: "Doublage isolant", range: "40 € – 100 € / m²" },
    ],
    prepare: ["La surface ou la longueur", "L'isolation souhaitée", "Les pièces concernées"],
  },
  {
    slug: "plâtrier",
    label: "Plâtrier",
    short: "Enduits, ratissage et reprises de murs.",
    workTypes: ["Reprise localisée", "Ratissage", "Enduit complet"],
    prices: [
      { label: "Reprise", range: "10 € – 20 € / m²" },
      { label: "Ratissage", range: "10 € – 20 € / m²" },
      { label: "Enduit", range: "10 € – 20 € / m²" },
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
      { label: "Plateforme", range: "Non chiffré" },
      { label: "Terrassement", range: "Non chiffré" },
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
      { label: "Massifs", range: "Non chiffré" },
      { label: "Jardin", range: "Non chiffré" },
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
      { label: "Permis", range: "Non chiffré" },
      { label: "Mission complète", range: "Non chiffré" },
    ],
    prepare: ["Le programme (pièces, surface)", "Le terrain ou le bien", "Si un permis est déjà en cours"],
  },
  {
    slug: "ravalement",
    label: "Ravalement",
    short: "Façade, fissures et imperméabilisation.",
    workTypes: ["Nettoyage", "Reprises de fissures", "Ravalement complet"],
    prices: [
      { label: "Nettoyage", range: "40 € – 110 € / m²" },
      { label: "Reprises", range: "40 € – 110 € / m²" },
      { label: "Ravalement complet", range: "40 € – 110 € / m²" },
    ],
    prepare: ["La surface de façade", "Le nombre d'étages", "Les désordres visibles"],
  },
  {
    slug: "ventilation",
    label: "Ventilation",
    short: "VMC, bouches et renouvellement d'air.",
    workTypes: ["Entretien", "Remplacement de VMC", "Installation neuve"],
    prices: [
      { label: "Entretien", range: "Non chiffré" },
      { label: "VMC double flux", range: "4 500 € – 15 000 €" },
      { label: "Installation", range: "4 500 € – 15 000 €" },
    ],
    prepare: ["Le type de VMC actuel", "Le nombre de pièces humides", "Les traces d'humidité"],
  },
];

const BY_SLUG = new Map(TRADES.map((trade) => [trade.slug, trade]));

export function getTrade(slug: string): TradeProfile | null {
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
}
