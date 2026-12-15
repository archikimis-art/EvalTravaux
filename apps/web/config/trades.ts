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
      { label: "Dépannage", range: "120 € – 400 €" },
      { label: "Chauffe-eau ou sanitaires", range: "800 € – 2 500 €" },
      { label: "Salle de bains", range: "4 000 € – 12 000 €" },
    ],
    prepare: ["Le symptôme et depuis quand", "Des photos de la fuite ou de l'existant", "L'accès (étage, copropriété, coupure d'eau)"],
  },
  {
    slug: "electricien",
    label: "Électricien",
    short: "Dépannage, tableau, prises ou remise aux normes.",
    workTypes: ["Dépannage", "Tableau électrique", "Rénovation électrique"],
    prices: [
      { label: "Dépannage", range: "100 € – 350 €" },
      { label: "Tableau électrique", range: "800 € – 2 200 €" },
      { label: "Rénovation du logement", range: "4 000 € – 12 000 €" },
    ],
    prepare: ["Le nombre de pièces et l'année du tableau", "Ce qui disjoncte, ou ce qu'il faut ajouter", "Si le logement est occupé pendant les travaux"],
  },
  {
    slug: "renovation",
    label: "Rénovation",
    short: "Rafraîchissement, rénovation partielle ou lourde.",
    workTypes: ["Rafraîchissement", "Rénovation partielle", "Rénovation complète"],
    prices: [
      { label: "Rafraîchissement", range: "200 € – 500 € / m²" },
      { label: "Rénovation partielle", range: "500 € – 900 € / m²" },
      { label: "Rénovation lourde", range: "900 € – 1 800 € / m²" },
    ],
    prepare: ["La surface et le nombre de pièces", "Les pièces concernées", "Le niveau de finition voulu"],
  },
  {
    slug: "peintre",
    label: "Peintre",
    short: "Murs, plafonds et boiseries.",
    workTypes: ["Une pièce", "Appartement", "Maison"],
    prices: [
      { label: "Une pièce", range: "300 € – 900 €" },
      { label: "Appartement", range: "1 500 € – 5 000 €" },
      { label: "Maison", range: "4 000 € – 12 000 €" },
    ],
    prepare: ["La surface des murs et plafonds", "L'état des supports (fissures, papier peint)", "Les teintes déjà choisies, ou non"],
  },
  {
    slug: "macon",
    label: "Maçon",
    short: "Ouvertures, murs, dalles et reprises.",
    workTypes: ["Reprise de mur", "Ouverture", "Dalle ou extension"],
    prices: [
      { label: "Reprise localisée", range: "400 € – 1 500 €" },
      { label: "Ouverture de mur", range: "1 500 € – 4 500 €" },
      { label: "Dalle ou extension", range: "8 000 € – 30 000 €" },
    ],
    prepare: ["Un plan ou un croquis simple", "Le mur porteur, si vous le savez", "L'accès du chantier"],
  },
  {
    slug: "couvreur",
    label: "Couvreur",
    short: "Fuite, tuiles, étanchéité et gouttières.",
    workTypes: ["Recherche de fuite", "Réfection partielle", "Toiture complète"],
    prices: [
      { label: "Recherche de fuite", range: "150 € – 500 €" },
      { label: "Réfection partielle", range: "1 500 € – 6 000 €" },
      { label: "Toiture complète", range: "8 000 € – 25 000 €" },
    ],
    prepare: ["Le type de couverture", "L'endroit de la fuite", "Si un échafaudage est déjà en place"],
  },
  {
    slug: "carreleur",
    label: "Carreleur",
    short: "Sols, murs, douche et crédence.",
    workTypes: ["Sol d'une pièce", "Douche", "Plusieurs pièces"],
    prices: [
      { label: "Une pièce", range: "600 € – 2 000 €" },
      { label: "Douche à l'italienne", range: "1 500 € – 4 000 €" },
      { label: "Plusieurs pièces", range: "3 000 € – 9 000 €" },
    ],
    prepare: ["La surface au sol ou au mur", "Le carrelage est-il déjà choisi", "Faut-il déposer l'ancien"],
  },
  {
    slug: "menuisier",
    label: "Menuisier",
    short: "Fenêtres, portes et agencement.",
    workTypes: ["Fenêtres", "Portes", "Agencement"],
    prices: [
      { label: "Une porte", range: "400 € – 1 500 €" },
      { label: "Fenêtres", range: "500 € – 1 200 € / unité" },
      { label: "Agencement sur mesure", range: "2 000 € – 8 000 €" },
    ],
    prepare: ["Les dimensions approximatives", "Le matériau souhaité", "La pose seule, ou la fourniture aussi"],
  },
  {
    slug: "chauffagiste",
    label: "Chauffagiste",
    short: "Chaudière, radiateurs ou pompe à chaleur.",
    workTypes: ["Entretien ou dépannage", "Remplacement de chaudière", "Pompe à chaleur"],
    prices: [
      { label: "Dépannage", range: "150 € – 450 €" },
      { label: "Chaudière", range: "2 500 € – 6 000 €" },
      { label: "Pompe à chaleur", range: "8 000 € – 16 000 €" },
    ],
    prepare: ["L'énergie actuelle", "La surface à chauffer", "L'âge de l'installation"],
  },
  {
    slug: "serrurier",
    label: "Serrurier",
    short: "Ouverture, cylindre et porte blindée.",
    workTypes: ["Ouverture de porte", "Changement de cylindre", "Porte blindée"],
    prices: [
      { label: "Ouverture", range: "120 € – 350 €" },
      { label: "Cylindre", range: "150 € – 400 €" },
      { label: "Porte blindée", range: "1 500 € – 4 000 €" },
    ],
    prepare: ["Le type de porte", "Si vous êtes bloqué dehors maintenant", "Le niveau de sécurité voulu"],
  },
  {
    slug: "plaquiste",
    label: "Plaquiste",
    short: "Cloisons, plafonds et isolation par l'intérieur.",
    workTypes: ["Cloison", "Faux plafond", "Doublage isolant"],
    prices: [
      { label: "Une cloison", range: "400 € – 1 200 €" },
      { label: "Faux plafond", range: "40 € – 80 € / m²" },
      { label: "Doublage", range: "50 € – 90 € / m²" },
    ],
    prepare: ["La surface ou la longueur", "L'isolation souhaitée", "Les pièces concernées"],
  },
  {
    slug: "plâtrier",
    label: "Plâtrier",
    short: "Enduits, ratissage et reprises de murs.",
    workTypes: ["Reprise localisée", "Ratissage", "Enduit complet"],
    prices: [
      { label: "Reprise", range: "200 € – 600 €" },
      { label: "Une pièce", range: "400 € – 1 200 €" },
      { label: "Logement", range: "2 000 € – 6 000 €" },
    ],
    prepare: ["L'état des murs", "La surface à enduire", "Si une peinture suit juste après"],
  },
  {
    slug: "terrassier",
    label: "Terrassier",
    short: "Terrassement, évacuation et accès.",
    workTypes: ["Tranchée", "Terrassement de plateforme", "Évacuation de terre"],
    prices: [
      { label: "Petite tranchée", range: "500 € – 1 500 €" },
      { label: "Plateforme", range: "2 000 € – 8 000 €" },
      { label: "Terrassement de maison", range: "8 000 € – 20 000 €" },
    ],
    prepare: ["La surface et la profondeur", "L'accès des engins", "Où évacuer la terre"],
  },
  {
    slug: "paysagiste",
    label: "Paysagiste",
    short: "Pelouse, terrasse végétalisée et abords.",
    workTypes: ["Entretien", "Création de massifs", "Aménagement complet"],
    prices: [
      { label: "Entretien", range: "150 € – 500 €" },
      { label: "Massifs", range: "800 € – 3 000 €" },
      { label: "Jardin complet", range: "4 000 € – 15 000 €" },
    ],
    prepare: ["La surface du jardin", "Ce qui existe déjà", "L'arrosage, oui ou non"],
  },
  {
    slug: "architecte",
    label: "Architecte",
    short: "Étude, permis et suivi d'un projet.",
    workTypes: ["Esquisse", "Permis de construire", "Mission complète"],
    prices: [
      { label: "Esquisse", range: "1 500 € – 4 000 €" },
      { label: "Permis", range: "3 000 € – 8 000 €" },
      { label: "Mission complète", range: "8 % – 12 % des travaux" },
    ],
    prepare: ["Le programme (pièces, surface)", "Le terrain ou le bien", "Si un permis est déjà en cours"],
  },
  {
    slug: "ravalement",
    label: "Ravalement",
    short: "Façade, fissures et imperméabilisation.",
    workTypes: ["Nettoyage", "Reprises de fissures", "Ravalement complet"],
    prices: [
      { label: "Nettoyage", range: "15 € – 30 € / m²" },
      { label: "Reprises", range: "30 € – 60 € / m²" },
      { label: "Ravalement complet", range: "50 € – 120 € / m²" },
    ],
    prepare: ["La surface de façade", "Le nombre d'étages", "Les désordres visibles"],
  },
  {
    slug: "ventilation",
    label: "Ventilation",
    short: "VMC, bouches et renouvellement d'air.",
    workTypes: ["Entretien", "Remplacement de VMC", "Installation neuve"],
    prices: [
      { label: "Entretien", range: "120 € – 300 €" },
      { label: "Remplacement", range: "400 € – 1 200 €" },
      { label: "Installation neuve", range: "1 500 € – 4 000 €" },
    ],
    prepare: ["Le type de VMC actuel", "Le nombre de pièces humides", "Les traces d'humidité"],
  },
];

const BY_SLUG = new Map(TRADES.map((trade) => [trade.slug, trade]));

export function getTrade(slug: string): TradeProfile | null {
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
}
