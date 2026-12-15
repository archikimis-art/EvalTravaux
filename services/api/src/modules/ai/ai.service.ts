import { Injectable } from "@nestjs/common";

export type EstimateLine = { label: string; amount: number };
export type EstimateResult = { lines: EstimateLine[]; total: number; basis: string };

type EstimateInput = {
  description?: string;
  workType?: string;
  surface?: number;
  budget?: string;
  trade?: string;
  city?: string;
};

@Injectable()
export class AiService {
  /**
   * Estimation indicative poste par poste.
   * À terme : LLM + base de prix ; pour le MVP : règles simples.
   */
  estimateProject(input: EstimateInput): EstimateResult {
    const given = input.surface && input.surface > 0 ? input.surface : 0;
    const surface = given || 70;
    const trade = (input.trade ?? "").toLowerCase();
    const work = (input.workType ?? "").toLowerCase();
    const assumed = given ? "" : " Surface non indiquée : hypothèse de 70 m² au sol.";

    let lines: EstimateLine[];
    let basis: string;

    if (trade.includes("lectricien")) {
      if (work.includes("dépannage") || work.includes("depannage")) {
        lines = [
          { label: "Déplacement", amount: 160 },
          { label: "Recherche de panne et petite réparation", amount: 220 },
        ];
        basis = "Forfait de dépannage. La surface du logement ne multiplie pas ce prix." + assumed;
      } else if (work.includes("tableau")) {
        lines = [
          { label: "Déplacement", amount: 160 },
          { label: "Tableau, différentiels et repiquage", amount: 1450 },
          { label: "Mise à la terre et reprises", amount: Math.round((250 + Math.max(0, surface - 40) * 8) / 10) * 10 },
        ];
        basis = "Remplacement de tableau, surtout un forfait, plus un complément selon la surface." + assumed;
      } else if (work.includes("nouvelle installation")) {
        lines = [
          { label: "Déplacement et étude", amount: 220 },
          { label: "Tableau et protections", amount: 1800 },
          { label: "Circuits, prises et éclairage", amount: Math.round((130 * surface) / 10) * 10 },
        ];
        basis = "Nouvelle installation : environ 130 € HT par m² au sol, plus un tableau neuf." + assumed;
      } else {
        lines = [
          { label: "Déplacement et diagnostic", amount: 180 },
          { label: "Tableau et protections", amount: 1400 },
          { label: "Circuits, prises et terre", amount: Math.round((100 * surface) / 10) * 10 },
        ];
        basis = "Rénovation électrique : environ 100 € HT par m² au sol pour les circuits, plus 1 400 € HT de tableau." + assumed;
      }
    } else {
      lines = [
        { label: "Installation de chantier", amount: 350 },
        { label: "Fourniture", amount: Math.round((45 * surface) / 10) * 10 },
        { label: "Main-d'œuvre", amount: Math.round((55 * surface) / 10) * 10 },
      ];
      basis = "Environ 100 € HT par m² au sol, fourniture et pose. Ordre de grandeur, pas un devis." + assumed;
    }

    const total = lines.reduce((sum, line) => sum + line.amount, 0);
    return { lines, total, basis };
  }
}
