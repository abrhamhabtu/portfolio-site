/**
 * Pre-shift inspection → shift report. Pure data + formatting.
 * Modeled on Abrham's real workflow: pre-shift vehicle inspections, documented
 * issues, and shift reports with process-improvement recommendations.
 */

export type ItemStatus = "pass" | "attention" | "fail" | "unchecked";

export interface ChecklistItem {
  id: string;
  label: string;
  critical: boolean;
}

export interface ChecklistSection {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export const CHECKLIST: ChecklistSection[] = [
  {
    id: "exterior",
    title: "Exterior walk-around",
    items: [
      { id: "tires", label: "Tires — tread depth, pressure, no visible damage", critical: true },
      { id: "lights", label: "Headlights, brake lights and turn signals working", critical: true },
      { id: "glass", label: "Windshield, windows and mirrors clear and intact", critical: false },
      { id: "body", label: "Body damage documented with photos", critical: false },
    ],
  },
  {
    id: "cabin",
    title: "Cabin & passenger area",
    items: [
      { id: "belts", label: "Seat belts present and latching at every seat", critical: true },
      { id: "exits", label: "Doors and emergency exits open freely", critical: true },
      { id: "climate", label: "Climate control working (Las Vegas heat)", critical: false },
      { id: "clean", label: "Interior clean and guest-ready", critical: false },
    ],
  },
  {
    id: "safety",
    title: "Safety equipment",
    items: [
      { id: "extinguisher", label: "Fire extinguisher charged and secured", critical: true },
      { id: "firstaid", label: "First-aid kit stocked", critical: false },
      { id: "triangles", label: "Warning triangles / reflectors on board", critical: false },
    ],
  },
  {
    id: "vehicle",
    title: "Vehicle systems",
    items: [
      { id: "brakes", label: "Brakes and parking brake feel normal", critical: true },
      { id: "warnings", label: "No warning lights on the dash", critical: true },
      { id: "energy", label: "Fuel / charge sufficient for the scheduled run", critical: false },
      { id: "fluids", label: "Fluids topped off, no leaks under the vehicle", critical: false },
    ],
  },
  {
    id: "docs",
    title: "Documents & dispatch",
    items: [
      { id: "papers", label: "Registration and insurance in the vehicle", critical: true },
      { id: "license", label: "Driver license / CDL and endorsements valid", critical: true },
      { id: "radio", label: "Dispatch app / GPS tracking online", critical: false },
    ],
  },
];

export const ALL_ITEMS: ChecklistItem[] = CHECKLIST.flatMap((s) => s.items);

export interface ShiftDetails {
  driver: string;
  vehicle: string;
  date: string;
  shiftStart: string;
  shiftEnd: string;
  odometerStart: string;
  odometerEnd: string;
  routeNotes: string;
  incidents: string;
  improvements: string;
}

export interface InspectionState {
  details: ShiftDetails;
  items: Record<string, ItemStatus>;
  notes: Record<string, string>;
}

export function emptyInspection(date = ""): InspectionState {
  return {
    details: {
      driver: "",
      vehicle: "",
      date,
      shiftStart: "",
      shiftEnd: "",
      odometerStart: "",
      odometerEnd: "",
      routeNotes: "",
      incidents: "",
      improvements: "",
    },
    items: Object.fromEntries(ALL_ITEMS.map((i) => [i.id, "unchecked" as ItemStatus])),
    notes: {},
  };
}

export type Readiness = "ready" | "ready-with-notes" | "not-ready" | "incomplete";

export interface ReadinessSummary {
  readiness: Readiness;
  checked: number;
  total: number;
  passed: number;
  attention: string[];
  failed: string[];
  criticalFailures: string[];
  score: number; // 0–100
  milesDriven: number | null;
}

export function summarize(state: InspectionState): ReadinessSummary {
  const total = ALL_ITEMS.length;
  let checked = 0;
  let passed = 0;
  const attention: string[] = [];
  const failed: string[] = [];
  const criticalFailures: string[] = [];
  let points = 0;
  for (const item of ALL_ITEMS) {
    const status = state.items[item.id] ?? "unchecked";
    if (status === "unchecked") continue;
    checked++;
    if (status === "pass") {
      passed++;
      points += 1;
    } else if (status === "attention") {
      attention.push(item.label);
      points += 0.5;
    } else {
      failed.push(item.label);
      if (item.critical) criticalFailures.push(item.label);
    }
  }
  const start = Number(state.details.odometerStart);
  const end = Number(state.details.odometerEnd);
  const milesDriven =
    state.details.odometerStart !== "" && state.details.odometerEnd !== "" && Number.isFinite(start) && Number.isFinite(end) && end >= start
      ? end - start
      : null;
  let readiness: Readiness;
  if (criticalFailures.length > 0) readiness = "not-ready";
  else if (checked < total) readiness = "incomplete";
  else if (attention.length > 0 || failed.length > 0) readiness = "ready-with-notes";
  else readiness = "ready";
  return {
    readiness,
    checked,
    total,
    passed,
    attention,
    failed,
    criticalFailures,
    score: Math.round((points / total) * 100),
    milesDriven,
  };
}

export const READINESS_LABEL: Record<Readiness, string> = {
  ready: "Ready to dispatch",
  "ready-with-notes": "Ready — with notes",
  "not-ready": "Not ready — do not dispatch",
  incomplete: "Inspection incomplete",
};

const STATUS_MARK: Record<ItemStatus, string> = { pass: "PASS", attention: "ATTN", fail: "FAIL", unchecked: "----" };

/** Plain-text shift report — what "Copy report" puts on the clipboard. */
export function formatReport(state: InspectionState): string {
  const d = state.details;
  const s = summarize(state);
  const lines: string[] = [];
  const field = (label: string, value: string) => lines.push(`${label.padEnd(16)}${value || "—"}`);
  lines.push("PRE-SHIFT INSPECTION & SHIFT REPORT");
  lines.push("=".repeat(36));
  field("Date", d.date);
  field("Driver", d.driver);
  field("Vehicle", d.vehicle);
  field("Shift", d.shiftStart || d.shiftEnd ? `${d.shiftStart || "—"} → ${d.shiftEnd || "—"}` : "");
  field("Odometer", d.odometerStart || d.odometerEnd ? `${d.odometerStart || "—"} → ${d.odometerEnd || "—"}` : "");
  if (s.milesDriven !== null) field("Miles driven", String(s.milesDriven));
  lines.push("");
  lines.push(`STATUS: ${READINESS_LABEL[s.readiness].toUpperCase()}  (${s.checked}/${s.total} checked · score ${s.score})`);
  lines.push("");
  for (const section of CHECKLIST) {
    lines.push(section.title.toUpperCase());
    for (const item of section.items) {
      const status = state.items[item.id] ?? "unchecked";
      const note = state.notes[item.id]?.trim();
      lines.push(`  [${STATUS_MARK[status]}] ${item.label}${item.critical ? " *" : ""}${note ? ` — ${note}` : ""}`);
    }
    lines.push("");
  }
  lines.push("* safety-critical item");
  lines.push("");
  lines.push("ROUTE / SERVICE NOTES");
  lines.push(d.routeNotes.trim() || "—");
  lines.push("");
  lines.push("ISSUES & INCIDENTS");
  lines.push(d.incidents.trim() || "None reported.");
  lines.push("");
  lines.push("PROCESS-IMPROVEMENT RECOMMENDATIONS");
  lines.push(d.improvements.trim() || "—");
  return lines.join("\n");
}

export function isInspectionState(value: unknown): value is InspectionState {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.details === "object" && v.details !== null && typeof v.items === "object" && v.items !== null && typeof v.notes === "object" && v.notes !== null;
}
