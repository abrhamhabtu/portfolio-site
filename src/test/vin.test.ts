import { describe, expect, it } from "vitest";
import { computeCheckDigit, decodeVin, hardwareHeuristic, rankInventory, transliterate, validateVin, withCheckDigit } from "../features/vin/decoder";
import { SAMPLE_INVENTORY } from "../features/vin/inventory";

// Check digits below were computed independently (Python, outside this codebase).
const KNOWN_VALID = [
  ["1M8GDM9AXKP042788", "X"], // classic textbook example (remainder 10 → X)
  ["11111111111111111", "1"],
  ["5YJ3E1EA2KF317000", "2"],
  ["7SAYGDEEXRA100423", "X"],
  ["5YJSA1E29NF462071", "9"],
  ["7G2CEHED3SA021187", "3"],
  ["5YJYGDEE6PF218840", "6"],
] as const;

describe("VIN check digit", () => {
  it.each(KNOWN_VALID)("computes %s → %s", (vin, digit) => {
    expect(computeCheckDigit(vin)).toBe(digit);
    expect(validateVin(vin).valid).toBe(true);
  });

  it("transliterates per ISO 3779 (I, O, Q are illegal)", () => {
    expect(transliterate("A")).toBe(1);
    expect(transliterate("J")).toBe(1);
    expect(transliterate("S")).toBe(2);
    expect(transliterate("Z")).toBe(9);
    expect(transliterate("7")).toBe(7);
    expect(() => transliterate("I")).toThrow();
    expect(() => transliterate("O")).toThrow();
    expect(() => transliterate("Q")).toThrow();
  });

  it("flags a wrong check digit and reports the expected one", () => {
    const v = validateVin("5YJ3E1EA0KF317000");
    expect(v.valid).toBe(false);
    expect(v.issues).toContain("check-digit");
    expect(v.expectedCheckDigit).toBe("2");
    expect(v.actualCheckDigit).toBe("0");
  });

  it("flags length and illegal characters", () => {
    expect(validateVin("5YJ3E1").issues).toEqual(["length"]);
    expect(validateVin("5YJ3E1EA2KF31700O").issues).toEqual(["characters"]);
  });

  it("normalizes whitespace, dashes and case", () => {
    expect(validateVin(" 5yj3e1ea2-kf317000 ").valid).toBe(true);
  });

  it("withCheckDigit repairs position 9", () => {
    expect(withCheckDigit("7SAYGDEE0RA100423")).toBe("7SAYGDEEXRA100423");
  });
});

describe("Tesla decoding", () => {
  it("decodes a Model Y from Austin", () => {
    const d = decodeVin("7SAYGDEEXRA100423");
    expect(d.isTesla).toBe(true);
    expect(d.model).toBe("Model Y");
    expect(d.modelYear).toBe(2024);
    expect(d.plant).toMatch(/Austin/);
    expect(d.serial).toBe("100423");
    expect(d.hardware.guess).toBe("HW4");
  });

  it("decodes a 2019 Model 3 from Fremont as HW3 era", () => {
    const d = decodeVin("5YJ3E1EA2KF317000");
    expect(d.model).toBe("Model 3");
    expect(d.modelYear).toBe(2019);
    expect(d.plant).toMatch(/Fremont/);
    expect(d.hardware.guess).toBe("HW3");
  });

  it("treats 2023 Model Y as a transition year", () => {
    expect(hardwareHeuristic("Model Y", 2023).guess).toBe("Mixed");
    expect(hardwareHeuristic("Cybertruck", 2025).guess).toBe("HW4");
    expect(hardwareHeuristic("Model S", 2017).guess).toBe("HW2.x");
  });

  it("does not claim non-Tesla VINs", () => {
    const d = decodeVin("1M8GDM9AXKP042788");
    expect(d.valid).toBe(true);
    expect(d.isTesla).toBe(false);
    expect(d.model).toBeNull();
  });
});

describe("inventory ranking", () => {
  it("sample inventory VINs are all structurally valid", () => {
    for (const car of SAMPLE_INVENTORY) expect(validateVin(car.vin).valid).toBe(true);
  });

  it("ranks deterministically and respects weights", () => {
    const hw = rankInventory(SAMPLE_INVENTORY, { price: 0, mileage: 0, hardware: 1 });
    expect(hw[0]!.decoded.hardware.guess).toBe("HW4");
    const cheap = rankInventory(SAMPLE_INVENTORY, { price: 1, mileage: 0, hardware: 0 });
    expect(cheap[0]!.price).toBe(Math.min(...SAMPLE_INVENTORY.map((c) => c.price)));
    expect(cheap.map((c) => c.rank)).toEqual(cheap.map((_, i) => i + 1));
    expect(rankInventory(SAMPLE_INVENTORY, { price: 1, mileage: 1, hardware: 1 })).toEqual(rankInventory(SAMPLE_INVENTORY, { price: 1, mileage: 1, hardware: 1 }));
  });

  it("handles empty input", () => {
    expect(rankInventory([], { price: 1, mileage: 1, hardware: 1 })).toEqual([]);
  });
});
