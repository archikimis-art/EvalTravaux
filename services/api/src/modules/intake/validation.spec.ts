import { isEmail, isPostalCode, normalizeFrPhone, normalizeSiret } from "./validation";

describe("intake validation", () => {
  it("accepts French emails and phones", () => {
    expect(isEmail("camille.martin@exemple.fr")).toBe(true);
    expect(isEmail("pas-un-email")).toBe(false);
    expect(normalizeFrPhone("06 12 34 56 78")).toBe("0612345678");
    expect(normalizeFrPhone("+33 6 12 34 56 78")).toBe("0612345678");
    expect(normalizeFrPhone("123")).toBeNull();
    expect(isPostalCode("97400")).toBe(true);
    expect(isPostalCode("9740")).toBe(false);
  });

  it("checks SIRET Luhn", () => {
    expect(normalizeSiret("73282932000074")).toBe("73282932000074");
    expect(normalizeSiret("12345678901234")).toBeNull();
  });
});
