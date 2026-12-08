export type ArtifactCategory = "Web" | "Tools" | "Documents";

export interface ArtifactMeta {
  slug: string;
  title: string;
  category: ArtifactCategory;
  kindLabel: string;
  /** Always shown on the card + panel so nobody mistakes a demo for production data. */
  demoLabel: string;
  blurb: string;
  description: string;
  groundedIn: string[];
  howItWorks: string[];
  /** Related project slug, if any. */
  project?: string;
  askPrompt: string;
  accent: "tesla" | "blue" | "green" | "clay" | "ink";
}

export const ARTIFACTS: ArtifactMeta[] = [
  {
    slug: "vegas-fleet-dispatch",
    title: "Las Vegas Fleet Dispatch Simulator",
    category: "Web",
    kindLabel: "Simulation · A/B Race",
    demoLabel: "Interactive simulation · illustrative data",
    blurb: "Deterministic Vegas corridor sim with real ops scenarios (F1 Strip Closure, 115°F Drain, Convention Surge) and side-by-side Nearest vs. Balanced A/B race.",
    description:
      "Ride requests spawn around Las Vegas hotspots — the Strip, Downtown, the Convention Center and the airport. Trigger real Vegas stress scenarios or run a side-by-side A/B race comparing Nearest vs. Balanced dispatch on the exact same seed.",
    groundedIn: [
      "Real-time dispatch across Las Vegas at Discreet Transportation (2023–present).",
      "GPS monitoring and live route-conflict resolution for a 10+ vehicle fleet at Lion Transportation.",
      "Vegas Fleet Command & Las Vegas Strip 3D Autonomy Sim open-source repos on GitHub.",
    ],
    howItWorks: [
      "Pure TypeScript simulation core with a seeded Mulberry32 RNG — identical seeds replay identically for fair A/B races.",
      "Real Las Vegas stress scenarios dynamically alter corridor routing (F1 Strip Closure detour), demand multipliers, and desert battery drain.",
      "Vehicles drain battery while moving and return to the depot to charge — the kind of constraint an autonomous fleet lives with.",
    ],
    project: "vegas-fleet-command",
    askPrompt: "Why is fleet-operations experience valuable for autonomous vehicles?",
    accent: "clay",
  },
  {
    slug: "agent-office-floor",
    title: "Agent Office — Multi-Agent Floor",
    category: "Web",
    kindLabel: "Agentic Sandbox",
    demoLabel: "Interactive riff on github.com/abrhamhabtu/agent-office",
    blurb: "Hire Claude Code, Antigravity, Codex, and GrokBot workers at open desks, assign GitHub issues from the cork board, and hit the coffee machine for a 2× buzz.",
    description:
      "A miniature interactive command floor inspired by Abrham’s open-source Agent Office repo. Seat different AI coding agents at open desks, dispatch real engineering tasks from the cork board, watch simulated terminal output stream live, and brew office coffee to double throughput.",
    groundedIn: [
      "Agent Office — Abrham’s open-source 3D virtual office for Claude Code, OpenCode, and Codex workers.",
      "Agent Skills — Abrham’s syncable markdown skill library across Claude Code, Cursor, Hermes, and OpenCode.",
    ],
    howItWorks: [
      "Pure state machine modeling desks, assigned agent personas, corkboard backlog, live terminal logs, and coffee buzz decay.",
      "Every worker processes queued issues at its desk and reports PR completions back to the floor feed.",
    ],
    project: "agent-office",
    askPrompt: "Tell me about Agent Office and how Abrham uses AI coding agents.",
    accent: "clay",
  },
  {
    slug: "relay-flow-builder",
    title: "Relay — DM Automation Flow Tester",
    category: "Tools",
    kindLabel: "Flow Simulator",
    demoLabel: "Interactive riff on github.com/abrhamhabtu/relay-manychat-clone",
    blurb: "Test comment-to-DM and story-reply triggers, toggle automation branches, and watch messages route live through a visual node flow into a DM inbox.",
    description:
      "Inspired by Relay, Abrham’s open-source self-hosted ManyChat alternative on Cloudflare. Pick an incoming trigger, customize the keyword & follow-up branch, fire a test event, and watch each node light up into the live inbox preview.",
    groundedIn: [
      "Relay (relay-manychat-clone) — TypeScript + Cloudflare Workers self-hosted Instagram DM automation.",
    ],
    howItWorks: [
      "Deterministic flow evaluator checks trigger type, keyword match, tag condition, and reply template.",
      "Runs 100% in your browser — no webhooks or Instagram accounts required.",
    ],
    project: "relay-dm",
    askPrompt: "What has Abrham built?",
    accent: "blue",
  },
  {
    slug: "tesla-vin-decoder",
    title: "Tesla VIN Decoder & HW4 Ranker",
    category: "Tools",
    kindLabel: "Tool",
    demoLabel: "Interactive demo · sample inventory is illustrative",
    blurb: "ISO 3779 check-digit validation, model-year and plant decoding, a heuristic HW3/HW4 badge, and a ranked sample inventory.",
    description:
      "A browser-native take on the idea behind Abrham’s Tesla Inventory Analyzer extension: paste a VIN, validate its North American check digit, decode the model, year and factory, and rank a sample inventory by price, mileage and hardware generation.",
    groundedIn: [
      "Tesla Inventory Analyzer — a Manifest V3 Chrome extension that decodes VINs to find HW4 vehicles (2025).",
      "Two years on the line at Tesla’s Gigafactory in Reno (2018–2020).",
    ],
    howItWorks: [
      "Check digit: transliterate letters to numbers, multiply by the position weights 8-7-6-5-4-3-2-10-0-9-8-7-6-5-4-3-2, take the sum mod 11 (10 → X).",
      "Position 10 encodes the model year and position 11 the assembly plant.",
      "Hardware generation is a heuristic based on model and model year — always confirm on the vehicle itself.",
    ],
    project: "tesla-inventory-analyzer",
    askPrompt: "Walk me through the Tesla Inventory Analyzer.",
    accent: "tesla",
  },
  {
    slug: "pre-shift-inspection",
    title: "Pre-Shift Inspection → Shift Report",
    category: "Documents",
    kindLabel: "Document generator",
    demoLabel: "Interactive demo · nothing is sent anywhere",
    blurb: "A readiness and safety checklist that turns into a clean, printable shift report with process-improvement notes.",
    description:
      "Modeled on the workflow Abrham runs every shift: walk the vehicle, document issues, decide if it’s safe to dispatch, and close the shift with a report that recommends process improvements. Everything stays in your browser.",
    groundedIn: [
      "Conducts pre-shift vehicle inspections and documents issues (Discreet Transportation).",
      "Writes detailed shift reports with process-improvement recommendations.",
      "Holds a CDL Class B with passenger endorsement; trained drivers on safety protocols at Lion Transportation.",
    ],
    howItWorks: [
      "Each checklist item is pass / attention / fail; any failed safety-critical item blocks dispatch.",
      "The report is generated by a pure function and rendered with print CSS — print it or copy it as text.",
    ],
    project: "fleet-ops",
    askPrompt: "Tell me about Abrham’s fleet operations experience.",
    accent: "green",
  },
  {
    slug: "tradepilot-journal",
    title: "TradePilot Journal Widget",
    category: "Web",
    kindLabel: "Widget",
    demoLabel: "Interactive demo · sample trades are illustrative",
    blurb: "Log trades, watch the equity curve redraw, and read win rate, expectancy and drawdown at a glance.",
    description:
      "A compact riff on TradePilot, the open-source AI trading journal Abrham built for futures and prop-firm traders. Add or remove trades and the metrics recompute instantly; your journal is saved in this browser only.",
    groundedIn: [
      "TradePilot — open-source Next.js, TypeScript and Tailwind trading journal on GitHub.",
    ],
    howItWorks: [
      "Pure metrics module: P&L per trade, win rate, average win/loss, expectancy, profit factor and max drawdown.",
      "Equity curve is a hand-built SVG path — no chart library.",
      "Not financial advice; the sample trades are made up.",
    ],
    project: "tradepilot",
    askPrompt: "Tell me about TradePilot.",
    accent: "blue",
  },
  {
    slug: "resume",
    title: "Resume — PDF Viewer",
    category: "Documents",
    kindLabel: "Document",
    demoLabel: "Abrham’s current resume (PDF)",
    blurb: "Read the one-page resume inline or download the PDF.",
    description: "Abrham’s current one-page resume: education, skills, experience, projects and certifications.",
    groundedIn: ["The same PDF Abrham sends to recruiters."],
    howItWorks: ["Served from this site’s own origin and embedded inline; download it directly if your browser blocks inline PDFs."],
    askPrompt: "Give me the 30-second version of Abrham.",
    accent: "ink",
  },
];

export const ARTIFACT_FILTERS = ["All", "Web", "Tools", "Documents"] as const;
export type ArtifactFilter = (typeof ARTIFACT_FILTERS)[number];

export function getArtifact(slug: string | undefined): ArtifactMeta | undefined {
  return ARTIFACTS.find((a) => a.slug === slug);
}
