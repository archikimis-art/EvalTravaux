export type BillLine = {
  label: string;
  unit: string;
  quantity: number | null;
  unitLow: number | null;
  unitHigh: number | null;
  low: number | null;
  high: number | null;
  source: "ademe" | "sdes" | null;
  adds: boolean;
  included: boolean;
};

type Spec = {
  label: string;
  unit: "ens." | "u" | "m²" | "ml";
  qty: "one" | "measure";
  price?: { low: number; high: number; source: "ademe" | "sdes"; kind: "unit" | "job" };
  included?: boolean;
};

const open = (label: string, unit: Spec["unit"], qty: Spec["qty"]): Spec => ({ label, unit, qty });
const unitPrice = (label: string, unit: Spec["unit"], low: number, high: number): Spec => ({
  label, unit, qty: "measure", price: { low, high, source: "ademe", kind: "unit" },
});
const jobPrice = (label: string, low: number, high: number, source: "ademe" | "sdes" = "ademe"): Spec => ({
  label, unit: "ens.", qty: "one", price: { low, high, source, kind: "job" },
});

function specs(trade: string, work: string): Spec[] {
  const name = trade.toLowerCase();
  const job = work.toLowerCase();
  if (job === "autre") return [open("Préparation", "ens.", "one"), open("Travaux décrits", "ens.", "one"), open("Finitions", "ens.", "one")];
  if (name.includes("plomb")) {
    if (job.includes("thermodynamique")) return [open("Dépose de l'appareil existant", "ens.", "one"), jobPrice("Chauffe-eau thermodynamique, fourniture et pose", 2549, 3497), open("Raccordement électrique dédié", "ens.", "one"), open("Groupe de sécurité et évacuation", "ens.", "one")];
    if (job.includes("combin")) return [open("Dépose et adaptation du chauffage", "ens.", "one"), jobPrice("Système solaire combiné, fourniture et pose", 12683, 19766), open("Capteurs et liaisons", "ens.", "one")];
    if (job.includes("solaire") || job.includes("chauffe")) return [open("Dépose de l'appareil existant", "ens.", "one"), jobPrice("Chauffe-eau solaire, fourniture et pose", 6069, 8310), open("Capteurs et liaisons", "ens.", "one")];
    if (job.includes("salle")) return [open("Dépose des appareils et revêtements", "ens.", "one"), open("Alimentations et évacuations", "ens.", "one"), open("Appareils sanitaires", "ens.", "one"), open("Étanchéité de la zone d'eau", "m²", "measure"), open("Carrelage et faïence", "m²", "measure")];
    if (job.includes("dépannage") || job.includes("depannage")) return [open("Recherche de l'origine", "ens.", "one"), open("Réparation", "ens.", "one"), open("Remise en eau et essai", "ens.", "one")];
    return [open("Alimentation eau froide", "ens.", "one"), open("Alimentation eau chaude", "ens.", "one"), open("Évacuations", "ens.", "one")];
  }
  if (name.includes("lectricien")) return [open("Repérage de l'installation", "ens.", "one"), open("Tableau", "ens.", "one"), open("Circuits, prises et éclairage", "ens.", "one"), open("Mise à la terre", "ens.", "one")];
  if (name.includes("peintre")) {
    if (job.includes("porte")) return [open("Protection des sols", "ens.", "one"), open("Ponçage et préparation", "u", "measure"), open("Impression", "u", "measure"), open("Deux couches de finition", "u", "measure")];
    if (job.includes("papier")) return [open("Préparation du support", "m²", "measure"), open("Encollage et pose", "m²", "measure"), open("Raccords et finitions", "ens.", "one")];
    return [open("Protection des sols et meubles", "ens.", "one"), open("Préparation des supports", "m²", "measure"), open("Impression", "m²", "measure"), open("Deux couches de finition", "m²", "measure")];
  }
  if (name.includes("plaquiste")) {
    if (job.includes("comble")) return [open("Accès et protection", "ens.", "one"), unitPrice("Isolation des combles perdus", "m²", 26, 57), open("Trappe et contour", "ens.", "one")];
    if (job.includes("rampant")) return [open("Préparation des rampants", "m²", "measure"), unitPrice("Isolation des rampants", "m²", 48, 89), open("Parement", "m²", "measure")];
    if (job.includes("plancher")) return [open("Préparation du plancher", "m²", "measure"), unitPrice("Isolation du plancher bas", "m²", 40, 60)];
    if (job.includes("cloison")) return [open("Ossature", "ml", "measure"), open("Plaques et bandes", "m²", "measure"), open("Porte de cloison, si prévue", "u", "one")];
    if (job.includes("plafond")) return [open("Ossature du plafond", "m²", "measure"), open("Plaques et bandes", "m²", "measure")];
    return [open("Préparation des murs", "m²", "measure"), unitPrice("Isolation des murs par l'intérieur", "m²", 42, 71), open("Pare-vapeur", "m²", "measure"), open("Plaques et bandes", "m²", "measure")];
  }
  if (name.includes("ravalement")) {
    if (job.includes("extérieur") || job.includes("exterieur") || job.includes("isolation")) return [open("Échafaudage", "ens.", "one"), unitPrice("Isolation des murs par l'extérieur", "m²", 111, 181), open("Finition de façade", "m²", "measure")];
    if (job.includes("nettoyage")) return [open("Protection des abords", "ens.", "one"), open("Nettoyage de la façade", "m²", "measure")];
    return [open("Échafaudage", "ens.", "one"), open("Reprises de façade", "m²", "measure"), open("Finition", "m²", "measure")];
  }
  if (name.includes("chauffag")) {
    if (job.includes("entretien") || job.includes("dépannage") || job.includes("depannage")) return [open("Contrôle de l'installation", "ens.", "one"), open("Pièces à remplacer", "ens.", "one")];
    if (job.includes("sol")) return [open("Isolant de sol", "m²", "measure"), open("Tubes ou câble", "m²", "measure"), open("Raccordement au générateur", "ens.", "one")];
    if (job.includes("air-air")) return [open("Dépose de l'existant", "ens.", "one"), jobPrice("Pompe à chaleur air-air, fourniture et pose", 4699, 11283), open("Liaisons frigorifiques", "ens.", "one")];
    if (job.includes("air-eau") || job.includes("pompe")) return [open("Dépose de la chaudière", "ens.", "one"), jobPrice("Pompe à chaleur air-eau, fourniture et pose", 9797, 14846), open("Unité extérieure et liaisons", "ens.", "one")];
    if (job.includes("bois")) return [open("Dépose de l'appareil", "ens.", "one"), jobPrice("Chaudière bois, fourniture et pose", 3772, 6677), open("Fumisterie", "ens.", "one")];
    if (job.includes("poêle") || job.includes("poele")) return [open("Arrivée d'air et conduit", "ens.", "one"), jobPrice("Poêle, fourniture et pose", 3685, 5856)];
    if (job.includes("gaz")) return [open("Dépose de la chaudière", "ens.", "one"), jobPrice("Chaudière gaz, fourniture et pose", 3880, 6822), open("Fumisterie et raccordement", "ens.", "one")];
    return [open("Générateur", "ens.", "one"), open("Réseau de chauffage", "ens.", "one"), open("Régulation", "ens.", "one")];
  }
  if (name.includes("menuisier")) {
    if (job.includes("porte-fenêtre") || job.includes("porte-fenetre")) return [open("Dépose", "u", "measure"), unitPrice("Porte-fenêtre, fourniture et pose", "u", 709, 1519), open("Habillage et étanchéité", "u", "measure")];
    if (job.includes("fenêtre") || job.includes("fenetre")) return [open("Dépose", "u", "measure"), unitPrice("Fenêtre, fourniture et pose", "u", 381, 850), open("Habillage et étanchéité", "u", "measure")];
    if (job.includes("porte")) return [open("Dépose", "u", "measure"), unitPrice("Porte, fourniture et pose", "u", 1438, 2364), open("Quincaillerie", "u", "measure")];
    if (job.includes("parquet")) return [open("Préparation du sol", "m²", "measure"), open("Pose du parquet", "m²", "measure"), open("Finitions", "ml", "measure")];
    return [open("Relevé", "ens.", "one"), open("Fourniture", "ens.", "one"), open("Pose", "ens.", "one")];
  }
  if (name.includes("ventilation")) {
    if (job.includes("entretien")) return [open("Contrôle de l'appareil", "ens.", "one"), open("Nettoyage des bouches", "ens.", "one"), open("Filtres, si l'appareil en a", "ens.", "one")];
    const machine = job.includes("double")
      ? jobPrice("VMC double flux, fourniture et pose", 3508, 5504)
      : job.includes("hygro b")
        ? jobPrice("VMC hygroréglable B, fourniture et pose", 870, 1426)
        : job.includes("hygro a")
          ? jobPrice("VMC hygroréglable A, fourniture et pose", 803, 1280)
          : job.includes("simple")
            ? jobPrice("VMC simple flux, fourniture et pose", 672, 1193)
            : open("Appareil de ventilation", "ens.", "one");
    return [open("Dépose de l'existant", "ens.", "one"), machine, open("Réseau et bouches", "ens.", "one")];
  }
  if (name.includes("rénovation") || name.includes("renovation")) {
    const observed = job.includes("murs") ? 9000
      : job.includes("ouverture") ? 7000
        : job.includes("chauffage") ? 5500
          : job.includes("climatisation") ? 4000
            : job.includes("toiture") || job.includes("comble") ? 3750
              : job.includes("plancher") ? 2600
                : job.includes("eau") ? 1600
                  : job.includes("ventilation") ? 750
                    : job.includes("ensemble") ? 11000
                      : null;
    if (observed) return [jobPrice(work, observed, observed, "sdes"), { label: "Détail du geste, non séparé par l'enquête", unit: "ens.", qty: "one", included: true }];
  }
  if (name.includes("carreleur")) return [open("Dépose de l'existant", "m²", "measure"), open("Ragréage", "m²", "measure"), open("Pose du carrelage ou de la faïence", "m²", "measure"), open("Joints", "m²", "measure")];
  if (name.includes("maçon") || name.includes("macon")) {
    if (job.includes("chape")) return [open("Préparation du support", "m²", "measure"), open("Chape", "m²", "measure"), open("Joints de fractionnement", "ml", "measure")];
    if (job.includes("dalle") || job.includes("extension") || job.includes("fondation")) return [open("Implantation", "ens.", "one"), open("Fouilles", "ens.", "one"), open("Dalle ou fondations", "m²", "measure"), open("Évacuation des terres", "ens.", "one")];
    if (job.includes("chaînage") || job.includes("chainage") || job.includes("linteau") || job.includes("pilier") || job.includes("surélévation") || job.includes("surelevation")) return [open("Étaiement", "ens.", "one"), open("Chaînage, linteau ou pilier", "ml", "measure"), open("Reprise des appuis", "ens.", "one")];
    if (job.includes("ouverture")) return [open("Étaiement", "ens.", "one"), open("Percement", "ml", "measure"), open("Linteau", "ens.", "one"), open("Évacuation des gravats", "ens.", "one")];
    if (job.includes("démolition") || job.includes("demolition")) return [open("Protection des abords", "ens.", "one"), open("Démolition", "ml", "measure"), open("Évacuation des gravats", "ens.", "one")];
    if (job.includes("reprise") || job.includes("fissure") || job.includes("consolidation")) return [open("Relevé du désordre", "ens.", "one"), open("Reprise ou consolidation", "ml", "measure"), open("Évacuation des gravats", "ens.", "one")];
    if (job.includes("terrasse") || job.includes("allée") || job.includes("allee")) return [open("Préparation du sol", "m²", "measure"), open("Forme et dalle", "m²", "measure"), open("Évacuation des eaux", "ml", "measure")];
    if (job.includes("clôture") || job.includes("cloture") || job.includes("muret") || job.includes("soutènement") || job.includes("soutenement")) return [open("Implantation", "ens.", "one"), open("Semelle", "ml", "measure"), open("Élévation", "ml", "measure"), open("Évacuation des terres", "ens.", "one")];
    if (job.includes("enduit") || job.includes("crépi") || job.includes("crepi") || job.includes("façade") || job.includes("facade")) return [open("Échafaudage", "ens.", "one"), open("Préparation du support", "m²", "measure"), open("Enduit", "m²", "measure")];
    if (job.includes("humidité") || job.includes("humidite") || job.includes("drainage") || job.includes("étanchéité") || job.includes("etanche")) return [open("Relevé", "ens.", "one"), open("Traitement ou drainage", "ml", "measure"), open("Évacuation des terres", "ens.", "one")];
    return [open("Implantation", "ens.", "one"), open("Élévation du mur", "ml", "measure"), open("Chaînage", "ens.", "one"), open("Évacuation des gravats", "ens.", "one")];
  }
  if (name.includes("couvreur")) return [open("Accès et sécurité", "ens.", "one"), open("Dépose des éléments abîmés", "ens.", "one"), open("Réfection de la couverture", "m²", "measure"), open("Évacuation des eaux", "ml", "measure")];
  if (name.includes("serrur")) return [open("Ouverture ou relevé", "ens.", "one"), open("Organe de fermeture", "u", "one"), open("Essai", "ens.", "one")];
  if (name.includes("plâtrier") || name.includes("platrier")) return [open("Piquage des parties non adhérentes", "m²", "measure"), open("Enduit de rebouchage", "m²", "measure"), open("Ponçage", "m²", "measure")];
  if (name.includes("terrass")) return [open("Implantation", "ens.", "one"), open("Terrassement", "m²", "measure"), open("Évacuation des terres", "ens.", "one")];
  if (name.includes("paysag")) return [open("Préparation du sol", "m²", "measure"), open("Plantations ou engazonnement", "m²", "measure"), open("Arrosage, si prévu", "ens.", "one")];
  if (name.includes("architecte")) return [open("Relevé et programme", "ens.", "one"), open("Études", "ens.", "one"), open("Dossier administratif", "ens.", "one")];
  return [open("Préparation", "ens.", "one"), open("Travaux", "ens.", "one"), open("Finitions", "ens.", "one")];
}

export function buildBill(input: { trade: string; work: string; quantity: number | null }): BillLine[] {
  return specs(input.trade, input.work).map((line) => {
    const quantity = line.qty === "one" ? 1 : input.quantity;
    const canTotal = Boolean(line.price && (line.price.kind === "job" || quantity));
    const factor = line.price?.kind === "unit" ? quantity ?? 0 : 1;
    return {
      label: line.label,
      unit: line.unit,
      quantity,
      unitLow: line.price?.low ?? null,
      unitHigh: line.price?.high ?? null,
      low: canTotal && line.price ? Math.round(line.price.low * factor) : null,
      high: canTotal && line.price ? Math.round(line.price.high * factor) : null,
      source: line.price?.source ?? null,
      adds: Boolean(line.price),
      included: Boolean(line.included),
    };
  });
}

export function billTotals(lines: BillLine[]) {
  const priced = lines.filter((line) => line.adds && line.low !== null && line.high !== null);
  return {
    low: priced.reduce((sum, line) => sum + (line.low ?? 0), 0),
    high: priced.reduce((sum, line) => sum + (line.high ?? 0), 0),
    priced: priced.length,
    open: lines.filter((line) => line.low === null && !line.included).length,
  };
}

export function billText(lines: BillLine[]): string {
  const rows = lines.map((line) => {
    const qty = line.quantity === null ? "quantité à préciser" : `${line.quantity.toLocaleString("fr-FR")} ${line.unit}`;
    const money = line.low === null || line.high === null
      ? (line.included ? "inclus, non détaillé" : line.unitLow === null ? "à chiffrer" : "quantité manquante")
      : line.low === line.high
        ? `${line.low.toLocaleString("fr-FR")} €`
        : `${line.low.toLocaleString("fr-FR")} – ${line.high.toLocaleString("fr-FR")} € HT`;
    const origin = line.source === "ademe" ? "ADEME 2018" : line.source === "sdes" ? "SDES 2022-2023" : "sans prix officiel";
    return `${line.label} | ${qty} | ${money} | ${origin}`;
  });
  const totals = billTotals(lines);
  const total = totals.priced === 0
    ? "Aucun poste n'a de prix officiel."
    : `Total des postes officiels : ${totals.low.toLocaleString("fr-FR")} – ${totals.high.toLocaleString("fr-FR")} €. Les lignes à chiffrer ne sont pas additionnées.`;
  return ["Chiffrage détaillé", ...rows, total].join("\n");
}
