import { describe, expect, it } from "vitest";
import { classify, COMPANIES, COMPANY_IDS, detectCompany, replyLength, respond, titleFrom } from "../chat/engine";
import { buildSeedThreads, SEED_SPECS } from "../chat/seeds";
import type { Block } from "../chat/types";
import { getArtifact } from "../data/artifacts";
import { getProject } from "../data/projects";

const cases: Array<[string, string]> = [
  ["hi", "greeting"],
  ["Give me the 30-second version of Abrham.", "summary"],
  ["Why is Abrham a strong fit for autonomous vehicles?", "autonomy-fit"],
  ["Walk me through the Tesla Inventory Analyzer.", "project"],
  ["How does the VIN check digit work?", "vin-check"],
  ["Tell me about your time at the Tesla Gigafactory.", "experience"],
  ["What did you do managing fleets at Lion Transportation?", "experience"],
  ["Tell me about Abrham’s fleet operations experience.", "fleet"],
  ["How do you handle a delay or route conflict?", "dispatch-approach"],
  ["What are you studying now?", "education"],
  ["Is he certified? CDL?", "certifications"],
  ["How much can you really code?", "skills"],
  ["What has Abrham built?", "projects"],
  ["Show me something that proves it.", "artifacts"],
  ["Can I see the resume?", "resume"],
  ["How do I get in touch?", "contact"],
  ["Is he willing to relocate?", "location"],
  ["What’s the stack behind this site?", "site"],
  ["What salary is he after?", "compensation"],
  ["Why is Abrham a fit for Waymo?", "company-fit"],
  ["What's the weather on Mars?", "fallback"],
  ["How do autonomous operations work?", "autonomy-fit"],
];

describe("chat engine intents", () => {
  it.each(cases)("%s → %s", (q, intent) => {
    expect(classify(q).intent).toBe(intent);
    expect(respond(q).intent).toBe(intent);
  });

  it("does not mistake 'operate' or 'rating' substrings for other intents", () => {
    expect(classify("How do you operate a fleet?").intent).not.toBe("compensation");
    expect(classify("Tell me about operating the dispatch desk").intent).toBe("fleet");
  });

  it("is deterministic", () => {
    expect(respond("Tell me about TradePilot.")).toEqual(respond("Tell me about TradePilot."));
  });

  it("only links real project and artifact slugs and real URLs", () => {
    const prompts = cases.map(([q]) => q);
    for (const q of prompts) {
      for (const block of respond(q).blocks) {
        if (block.type === "projects") for (const s of block.slugs) expect(getProject(s)).toBeTruthy();
        if (block.type === "artifacts") for (const s of block.slugs) expect(getArtifact(s)).toBeTruthy();
        if (block.type === "links") for (const l of block.links) {
          expect(l.href).not.toBe("#");
          expect(l.href).toMatch(/^(\/|mailto:abrhamhabtu@gmail\.com|https:\/\/github\.com\/abrhamhabtu(\/(trade-pilot|portfolio-site))?$)/);
        }
      }
    }
  });

  it("never mentions LinkedIn", () => {
    for (const [q] of cases) expect(JSON.stringify(respond(q)).toLowerCase()).not.toContain("linkedin");
  });
});

describe("recruiter tailoring", () => {
  it.each(COMPANY_IDS)("tailors company-fit for %s", (id) => {
    const r = respond(`Why should ${COMPANIES[id].name} hire Abrham?`);
    expect(r.intent).toBe("company-fit");
    expect(r.company).toBe(id);
    const callout = r.blocks[0] as Extract<Block, { type: "callout" }>;
    expect(callout.title).toContain(COMPANIES[id].name);
  });

  it("prepends a recruiter callout to other intents when a company is selected", () => {
    const r = respond("What has Abrham built?", { mode: "recruiter", company: "aurora" });
    expect(r.company).toBe("aurora");
    expect(r.blocks[0]!.type).toBe("callout");
    expect(r.suggestions[0]).toContain("Aurora");
  });

  it("ignores the company in web mode", () => {
    const r = respond("What has Abrham built?", { mode: "web", company: "aurora" });
    expect(r.company).toBeNull();
  });

  it("detects companies by word", () => {
    expect(detectCompany("thinking about zoox")).toBe("zoox");
    expect(detectCompany("nothing here")).toBeNull();
  });
});

describe("model modes", () => {
  it("autopilot trims the answer", () => {
    const full = respond("Why is Abrham a strong fit for autonomous vehicles?");
    const short = respond("Why is Abrham a strong fit for autonomous vehicles?", { model: "autopilot" });
    expect(replyLength(short)).toBeLessThan(replyLength(full));
  });

  it("shadow mode appends sources", () => {
    const r = respond("Tell me about TradePilot.", { model: "shadow" });
    const last = r.blocks[r.blocks.length - 1]!;
    expect(last.type).toBe("callout");
    expect(JSON.stringify(last)).toContain("Resume");
  });
});

describe("seed threads", () => {
  it("builds five multi-turn threads deterministically", () => {
    const a = buildSeedThreads();
    expect(a).toHaveLength(5);
    expect(a).toEqual(buildSeedThreads());
    for (const t of a) expect(t.messages.length).toBeGreaterThanOrEqual(4);
    expect(new Set(SEED_SPECS.map((s) => s.id)).size).toBe(5);
  });

  it("no seed reply falls back", () => {
    for (const t of buildSeedThreads()) for (const m of t.messages) if (m.role === "assistant") expect(m.reply.intent).not.toBe("fallback");
  });

  it("titles are trimmed", () => {
    expect(titleFrom("hello there?")).toBe("Hello there");
    expect(titleFrom("a ".repeat(60)).length).toBeLessThanOrEqual(48);
  });
});
