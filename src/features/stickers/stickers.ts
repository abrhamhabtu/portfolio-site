/**
 * Laptop stickers — every sticker is a real skill, certification, strength or
 * tool from Abrham's resume, with the evidence it is backed by.
 */
import { PROFILE } from "../../data/profile";

export type StickerKind = "skill" | "cert" | "fleet" | "tool" | "badge";
export type Trait = "fleet-ops" | "software" | "safety" | "leadership" | "autonomy" | "data";
export type StickerShape = "pill" | "circle" | "badge" | "tag" | "hex";

export interface Sticker {
  id: string;
  label: string;
  kind: StickerKind;
  shape: StickerShape;
  tone: "clay" | "ink" | "cream" | "blue" | "green" | "red" | "gold";
  traits: Trait[];
  evidence: string;
}

export const STICKERS: Sticker[] = [
  { id: "python", label: "Python", kind: "skill", shape: "pill", tone: "blue", traits: ["software", "data"], evidence: "Python is on his technical skill list (resume)." },
  { id: "java", label: "Java", kind: "skill", shape: "pill", tone: "gold", traits: ["software"], evidence: "Built VacayMate, a native Android app, in Java with Room and SQLite." },
  { id: "javascript", label: "JavaScript", kind: "skill", shape: "tag", tone: "gold", traits: ["software"], evidence: "Built the Tesla Inventory Analyzer Chrome extension in JavaScript (Manifest V3)." },
  { id: "typescript", label: "React + TS", kind: "tool", shape: "pill", tone: "blue", traits: ["software"], evidence: "Built TradePilot with React, TypeScript and Tailwind at the world’s largest AI hackathon." },
  { id: "sql", label: "SQL", kind: "skill", shape: "circle", tone: "ink", traits: ["software", "data"], evidence: "SQL and data analysis are on his technical skill list; VacayMate persists data in SQLite." },
  { id: "git", label: "Git", kind: "tool", shape: "circle", tone: "red", traits: ["software"], evidence: "Git is on his technical skill list; his projects live on GitHub." },
  { id: "data", label: "Data Analysis", kind: "skill", shape: "tag", tone: "cream", traits: ["data", "software"], evidence: "Data analysis is on his technical skill list; TradePilot ships dashboards and analytics." },
  { id: "fleet", label: "Fleet Management", kind: "fleet", shape: "badge", tone: "clay", traits: ["fleet-ops", "leadership"], evidence: "Manages daily luxury-fleet operations at Discreet Transportation (2023–present)." },
  { id: "dispatch", label: "Real-time Dispatch", kind: "fleet", shape: "pill", tone: "clay", traits: ["fleet-ops", "autonomy"], evidence: "Coordinates schedules, vehicle readiness and real-time dispatch across Las Vegas." },
  { id: "routing", label: "Route Optimization", kind: "fleet", shape: "tag", tone: "green", traits: ["fleet-ops", "autonomy", "data"], evidence: "Thousands of Las Vegas rides plus live route-conflict resolution over GPS." },
  { id: "inspection", label: "Vehicle Inspection", kind: "fleet", shape: "hex", tone: "green", traits: ["safety", "fleet-ops"], evidence: "Runs pre-shift vehicle inspections and documents issues every shift." },
  { id: "safety", label: "Safety Compliance", kind: "fleet", shape: "badge", tone: "red", traits: ["safety", "leadership"], evidence: "Trained and onboarded drivers on safety protocols at Lion Transportation." },
  { id: "team", label: "Led 10+ drivers", kind: "badge", shape: "circle", tone: "clay", traits: ["leadership", "fleet-ops"], evidence: "Managed a team of 10+ drivers and vehicles at Lion Transportation (2020–2023)." },
  { id: "reports", label: "Shift Reports", kind: "fleet", shape: "tag", tone: "cream", traits: ["fleet-ops", "data"], evidence: "Writes detailed shift reports with process-improvement recommendations." },
  { id: "cdl", label: "CDL Class B · P", kind: "cert", shape: "badge", tone: "ink", traits: ["safety", "fleet-ops"], evidence: "Holds a CDL Class B with passenger endorsement." },
  { id: "aws", label: "AWS Cloud Practitioner", kind: "cert", shape: "hex", tone: "gold", traits: ["software"], evidence: "AWS Certified Cloud Practitioner." },
  { id: "itil", label: "ITIL v4", kind: "cert", shape: "circle", tone: "blue", traits: ["leadership", "software"], evidence: "Axelos ITIL v4 certified — service-management discipline." },
  { id: "giga", label: "Gigafactory alum", kind: "badge", shape: "badge", tone: "red", traits: ["autonomy", "leadership", "safety"], evidence: "Lead Production Associate at Tesla’s Gigafactory in Reno (2018–2020), promoted within the first year." },
  { id: "rating", label: "4.99★ driver", kind: "badge", shape: "circle", tone: "gold", traits: ["fleet-ops", "autonomy"], evidence: "Professional Uber/Lyft driver with a 4.99+ rating (2020–2024)." },
  { id: "msai", label: "M.S. AI SWE", kind: "badge", shape: "pill", tone: "ink", traits: ["software", "autonomy"], evidence: "M.S. AI Software Engineering at WGU (2025–2027, expected)." },
  { id: "vegas", label: "Las Vegas local", kind: "badge", shape: "tag", tone: "clay", traits: ["fleet-ops", "autonomy"], evidence: `Based in ${PROFILE.location}, with years of street-level knowledge of the city.` },
  { id: "agentic", label: "Claude Code + Bots", kind: "tool", shape: "badge", tone: "clay", traits: ["software", "autonomy"], evidence: "Built Agent Office (3D multi-agent workspace for Claude Code, Codex & OpenCode) and Agent Skills library on GitHub." },
  { id: "maplibre", label: "MapLibre 3D", kind: "tool", shape: "hex", tone: "blue", traits: ["software", "autonomy", "data"], evidence: "Built a 3D Las Vegas Strip driving simulator (23,764 buildings) and Vegas Fleet Command dashboard with MapLibre GL." },
  { id: "cloudflare", label: "Cloudflare Edge", kind: "tool", shape: "pill", tone: "gold", traits: ["software"], evidence: "Built Relay, an open-source self-hosted DM automation platform running on Cloudflare." },
];

export function getSticker(id: string): Sticker | undefined {
  return STICKERS.find((s) => s.id === id);
}
