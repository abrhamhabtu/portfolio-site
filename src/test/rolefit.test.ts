import { describe, expect, it } from "vitest";
import { clampToLid, generateRoleFit, isPlacedList, snap } from "../features/stickers/rolefit";
import { STICKERS } from "../features/stickers/stickers";

const place = (...ids: string[]) => ids.map((id, i) => ({ id, x: 20 + i * 5, y: 30, rot: 0 }));

describe("sticker role-fit generation", () => {
  it("returns an empty card with a mailto when nothing is placed", () => {
    const fit = generateRoleFit([]);
    expect(fit.empty).toBe(true);
    expect(fit.top).toBeNull();
    expect(fit.mailtoHref.startsWith("mailto:abrhamhabtu@gmail.com?")).toBe(true);
  });

  it("points ops-heavy laptops at AV fleet operations", () => {
    const fit = generateRoleFit(place("dispatch", "routing", "rating", "vegas", "giga"));
    expect(fit.top!.role.id).toBe("av-fleet-ops");
    expect(fit.headline).toContain("AV Fleet Operations");
    expect(fit.evidence.length).toBeGreaterThan(0);
  });

  it("points code-heavy laptops at fleet software", () => {
    const fit = generateRoleFit(place("python", "sql", "typescript", "git", "data"));
    expect(fit.top!.role.id).toBe("fleet-software");
  });

  it("tailors the email to the company and de-duplicates stickers", () => {
    const fit = generateRoleFit([...place("fleet", "team"), ...place("fleet")], "Zoox");
    expect(fit.stickers).toHaveLength(2);
    expect(fit.emailSubject).toContain("Zoox");
    expect(decodeURIComponent(fit.mailtoHref)).toContain("role on Zoox");
    expect(fit.traitMix.reduce((a, t) => a + t.percent, 0)).toBeGreaterThanOrEqual(98);
  });

  it("every sticker carries evidence text and at least one trait", () => {
    for (const s of STICKERS) {
      expect(s.evidence.length).toBeGreaterThan(10);
      expect(s.traits.length).toBeGreaterThan(0);
    }
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
  });

  it("clamps, snaps and validates placements", () => {
    expect(clampToLid(-10, 200)).toEqual({ x: 6, y: 92 });
    expect(snap(13.1)).toBe(14);
    expect(isPlacedList(place("git"))).toBe(true);
    expect(isPlacedList([{ id: "git", x: "1" }])).toBe(false);
  });
});
