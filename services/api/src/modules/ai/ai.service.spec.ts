import { AiService } from "./ai.service";

describe("AiService", () => {
  let service: AiService;

  beforeEach(() => {
    service = new AiService();
  });

  describe("estimateProject", () => {
    it("retourne des lignes et un total pour une surface par défaut", () => {
      const result = service.estimateProject({});
      expect(result.lines.length).toBeGreaterThan(0);
      expect(result.total).toBeGreaterThan(0);
      expect(result.basis).toContain("70");
      expect(result.lines.reduce((s, l) => s + l.amount, 0)).toBe(result.total);
    });

    it("adapte les montants à la surface", () => {
      const r60 = service.estimateProject({ surface: 60, trade: "électricien", workType: "Rénovation électrique" });
      const r120 = service.estimateProject({ surface: 120, trade: "électricien", workType: "Rénovation électrique" });
      expect(r120.total).toBeGreaterThan(r60.total);
    });

    it("ne facture pas un dépannage au mètre carré", () => {
      const small = service.estimateProject({ surface: 20, trade: "électricien", workType: "Dépannage" });
      const large = service.estimateProject({ surface: 120, trade: "électricien", workType: "Dépannage" });
      expect(small.total).toBe(large.total);
    });
  });
});
