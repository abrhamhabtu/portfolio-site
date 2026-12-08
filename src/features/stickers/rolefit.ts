/** "How Abrham fits your team" — generated from whichever stickers are on the lid. */
import { PROFILE } from "../../data/profile";
import { mailto } from "../../lib/mailto";
import { getSticker, type Sticker, type Trait } from "./stickers";

export interface PlacedSticker {
  id: string;
  x: number; // 0–100 (% of lid width)
  y: number; // 0–100 (% of lid height)
  rot: number; // degrees
}

export interface RoleArchetype {
  id: string;
  title: string;
  pitch: string;
  weights: Partial<Record<Trait, number>>;
}

export const ROLES: RoleArchetype[] = [
  {
    id: "av-fleet-ops",
    title: "AV Fleet Operations",
    pitch: "keeping an autonomous fleet safe, charged, dispatched and on time",
    weights: { "fleet-ops": 3, autonomy: 3, safety: 2, leadership: 1 },
  },
  {
    id: "fleet-software",
    title: "Fleet Software Engineer",
    pitch: "building the tools operators actually need, because he has been the operator",
    weights: { software: 3, data: 2, "fleet-ops": 2, autonomy: 1 },
  },
  {
    id: "fleet-ops-manager",
    title: "Fleet Operations Manager",
    pitch: "running drivers, vehicles and dispatch day to day",
    weights: { leadership: 3, "fleet-ops": 3, safety: 2 },
  },
  {
    id: "safety-readiness",
    title: "Vehicle Safety & Readiness Lead",
    pitch: "making sure every vehicle that leaves the depot is ready for the road",
    weights: { safety: 3, "fleet-ops": 2, leadership: 1 },
  },
];

export const TRAIT_LABEL: Record<Trait, string> = {
  "fleet-ops": "Fleet ops",
  software: "Software",
  safety: "Safety",
  leadership: "Leadership",
  autonomy: "Autonomy",
  data: "Data",
};

export interface RoleScore {
  role: RoleArchetype;
  score: number;
  percent: number;
}

export interface RoleFit {
  empty: boolean;
  stickers: Sticker[];
  ranked: RoleScore[];
  top: RoleScore | null;
  headline: string;
  evidence: string[];
  traitMix: Array<{ trait: Trait; label: string; percent: number }>;
  emailSubject: string;
  emailBody: string;
  mailtoHref: string;
}

export function scoreRole(role: RoleArchetype, stickers: Sticker[]): number {
  return stickers.reduce((sum, s) => sum + s.traits.reduce((t, trait) => t + (role.weights[trait] ?? 0), 0), 0);
}

export function generateRoleFit(placed: PlacedSticker[], company = ""): RoleFit {
  const seen = new Set<string>();
  const stickers: Sticker[] = [];
  for (const p of placed) {
    const s = getSticker(p.id);
    if (s && !seen.has(s.id)) {
      seen.add(s.id);
      stickers.push(s);
    }
  }
  const team = company.trim() || "your team";

  if (stickers.length === 0) {
    const body = `Hi ${PROFILE.firstName},\n\nI came across your portfolio and would like to talk about a role on ${team}.\n\n`;
    return {
      empty: true,
      stickers,
      ranked: ROLES.map((role) => ({ role, score: 0, percent: 0 })),
      top: null,
      headline: "Drop a few stickers on the lid to generate a role-fit card.",
      evidence: [],
      traitMix: [],
      emailSubject: `Role on ${team}`,
      emailBody: body,
      mailtoHref: mailto(`Role on ${team}`, body),
    };
  }

  const scores = ROLES.map((role) => ({ role, score: scoreRole(role, stickers) }));
  const max = Math.max(...scores.map((s) => s.score), 1);
  const ranked: RoleScore[] = scores
    .map((s) => ({ ...s, percent: Math.round((s.score / max) * 100) }))
    .sort((a, b) => b.score - a.score || ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
  const top = ranked[0]!;

  const relevance = (s: Sticker) => s.traits.reduce((t, trait) => t + (top.role.weights[trait] ?? 0), 0);
  const evidence = [...stickers]
    .sort((a, b) => relevance(b) - relevance(a) || stickers.indexOf(a) - stickers.indexOf(b))
    .slice(0, 5)
    .map((s) => s.evidence);

  const traitCounts = new Map<Trait, number>();
  for (const s of stickers) for (const t of s.traits) traitCounts.set(t, (traitCounts.get(t) ?? 0) + 1);
  const traitTotal = [...traitCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const traitMix = [...traitCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([trait, count]) => ({ trait, label: TRAIT_LABEL[trait], percent: Math.round((count / traitTotal) * 100) }));

  const headline = `${PROFILE.firstName} fits ${team} as ${/^[AEIOU]/i.test(top.role.title) ? "an" : "a"} ${top.role.title} — ${top.role.pitch}.`;
  const emailSubject = `${top.role.title} role on ${team}`;
  const emailBody =
    `Hi ${PROFILE.firstName},\n\n` +
    `I built a role-fit card on your portfolio and it pointed to ${top.role.title}. What stood out:\n` +
    evidence.map((e) => `- ${e}`).join("\n") +
    `\n\nWould you be open to a conversation about a role on ${team}?\n\nThanks,\n`;

  return {
    empty: false,
    stickers,
    ranked,
    top,
    headline,
    evidence,
    traitMix,
    emailSubject,
    emailBody,
    mailtoHref: mailto(emailSubject, emailBody),
  };
}

export function isPlacedList(value: unknown): value is PlacedSticker[] {
  return (
    Array.isArray(value) &&
    value.every(
      (p) =>
        p && typeof p === "object" &&
        typeof (p as PlacedSticker).id === "string" &&
        [(p as PlacedSticker).x, (p as PlacedSticker).y, (p as PlacedSticker).rot].every((n) => typeof n === "number" && Number.isFinite(n)),
    )
  );
}

export function clampToLid(x: number, y: number): { x: number; y: number } {
  return { x: Math.max(6, Math.min(94, x)), y: Math.max(8, Math.min(92, y)) };
}

/** Snap to a 2% grid — keeps placements tidy without feeling rigid. */
export function snap(n: number, grid = 2): number {
  return Math.round(n / grid) * grid;
}
