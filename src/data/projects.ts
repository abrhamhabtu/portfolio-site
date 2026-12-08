import { PROFILE } from "./profile";

export type ProjectCategory = "Software" | "Operations" | "Agentic AI";
export type ProjectPreview = "extension" | "dashboard" | "mobile" | "dispatch" | "office" | "flow" | "map3d";

export interface Project {
  slug: string;
  name: string;
  kind: string;
  year: string;
  category: ProjectCategory;
  platform: string;
  blurb: string;
  summary: string;
  highlights: string[];
  stack: string[];
  accent: "tesla" | "blue" | "green" | "clay";
  mono: string;
  preview: ProjectPreview;
  /** Public GitHub source link. */
  repo?: string;
  /** Related interactive artifacts on this site. */
  artifacts: string[];
  askPrompt: string;
}

export const PROJECTS: Project[] = [
  {
    slug: "agent-office",
    name: "Agent Office",
    kind: "3D Multi-Agent Workspace · Open Source",
    year: "2026",
    category: "Agentic AI",
    platform: "TypeScript · 3D Web",
    blurb: "A cartoon 3D office where your team sits Claude Code, OpenCode, and Codex workers at desks, shares live terminals, and tracks GitHub issues on cork boards.",
    summary:
      "A multiplayer 3D virtual office built around agentic software engineering: every GitHub repo is a floor in the building, teams ride elevators between repos, hire Claude Code / OpenCode / Codex workers at desks with shared live terminals, talk over voice, and grab coffee in the kitchen for a speed boost.",
    highlights: [
      "Every GitHub repository becomes its own color-coded floor with desks, issue/PR cork boards, and task queues.",
      "Sit Claude Code, OpenCode, or Codex workers at desks and watch or jump into shared live terminals.",
      "Built-in voice chat, lounge screen sharing, fire poles between floors, and a coffee machine speed-boost mechanic.",
    ],
    stack: ["TypeScript", "3D Web", "Claude Code", "Codex", "OpenCode", "GitHub CLI"],
    accent: "clay",
    mono: "Ao",
    preview: "office",
    repo: "https://github.com/abrhamhabtu/agent-office",
    artifacts: ["agent-office-floor"],
    askPrompt: "Tell me about Agent Office and how Abrham uses AI coding agents.",
  },
  {
    slug: "vegas-3d-sim",
    name: "Las Vegas Strip 3D Autonomy Sim",
    kind: "3D MapLibre + Google Maps Simulator · Public Repo",
    year: "2026",
    category: "Software",
    platform: "JavaScript · MapLibre · 3D",
    blurb: "3D Las Vegas Strip driving simulator with 23,764 building footprints, road elevation solver, lane graphs, and an automated 69-ride driving test suite.",
    summary:
      "A local 3D Las Vegas driving and geometry testbed combining Google raster streets/satellite imagery, OpenStreetMap lane tags and bridge levels, 23,764 projected building footprints, and a road-elevation + rail-clearance planner tested across 69 automated rides.",
    highlights: [
      "Projects 23,764 Las Vegas building footprints and landmark models into MapLibre’s Mercator frame.",
      "Includes a road elevation solver, lane graph, raised ramp grade interpolation, and 5.6m rail clearance planner.",
      "Automated driving suite runs 69 rides across 4 vehicle types checking signals, stop lines, and pavement containment.",
    ],
    stack: ["JavaScript", "MapLibre", "Google Maps API", "OpenStreetMap", "3D Geometry"],
    accent: "tesla",
    mono: "Vs",
    preview: "map3d",
    repo: "https://github.com/abrhamhabtu/vegas-google-maps-api",
    artifacts: ["vegas-fleet-dispatch"],
    askPrompt: "Why is fleet-operations experience valuable for autonomous vehicles?",
  },
  {
    slug: "vegas-fleet-command",
    name: "Vegas Fleet Command",
    kind: "Map-First Fleet Ops Dashboard · Public Repo",
    year: "2026",
    category: "Operations",
    platform: "React · TypeScript · MapLibre",
    blurb: "Map-first Las Vegas party-bus & shuttle ops command center with 3D vector map, dispatch manifest, airport shuttling, and conflict detection.",
    summary:
      "A map-first operations dashboard modeled after real Las Vegas fleet dispatch: live 2D/3D vector map with extruded buildings, 24-hour shift timeline scrubbing, dispatch manifest with passenger-capacity validation and conflict detection, airport ↔ hotel shuttle tracking, and CSV export.",
    highlights: [
      "Interactive MapLibre GL Las Vegas vector map with camera pitch/rotation, extruded buildings, and isometric bus markers.",
      "Dispatch manifest validates passenger capacity, detects exact-time conflicts, and exports CSV shift reports.",
      "Dedicated airport ↔ Venetian/Virgin Hotels shuttle analytics with stale-GPS handling and server-gated telematics architecture.",
    ],
    stack: ["React", "TypeScript", "Vite", "MapLibre GL", "Playwright"],
    accent: "clay",
    mono: "Vc",
    preview: "dispatch",
    repo: "https://github.com/abrhamhabtu/party-bus-ops-dashboard",
    artifacts: ["vegas-fleet-dispatch", "pre-shift-inspection"],
    askPrompt: "Tell me about Abrham’s fleet operations experience.",
  },
  {
    slug: "relay-dm",
    name: "Relay — Self-Hosted DM Automation",
    kind: "Cloudflare Automation Platform · Open Source",
    year: "2026",
    category: "Agentic AI",
    platform: "TypeScript · Cloudflare",
    blurb: "Open-source, self-hosted ManyChat alternative on Cloudflare for Instagram comment-to-DM, story replies, visual flow building, inbox, and metrics.",
    summary:
      "Instagram DM automation you own completely: comment-to-DM triggers, story reply automations, a visual node flow builder, unified inbox, and live conversion metrics — engineered to self-host cleanly on Cloudflare.",
    highlights: [
      "Comment-to-DM, story replies, and keyword triggers built on an owned Cloudflare stack.",
      "Visual automation flow builder with branching logic, inbox handoff, and response metrics.",
      "Eliminates recurring SaaS lock-in as an open-source ManyChat alternative.",
    ],
    stack: ["TypeScript", "Cloudflare Workers", "Flow Builder", "Webhooks"],
    accent: "blue",
    mono: "Rl",
    preview: "flow",
    repo: "https://github.com/abrhamhabtu/relay-manychat-clone",
    artifacts: ["relay-flow-builder"],
    askPrompt: "What has Abrham built?",
  },
  {
    slug: "tesla-inventory-analyzer",
    name: "Tesla Inventory Analyzer",
    kind: "Chrome Extension · Manifest V3",
    year: "2025",
    category: "Software",
    platform: "Chrome Extension",
    blurb: "Decodes Tesla VINs automatically to surface HW4 vehicles, then ranks inventory by price, mileage and hardware generation.",
    summary:
      "A Chrome extension Abrham built to help shoppers like himself find Tesla vehicles with HW4 hardware. It decodes VINs automatically and applies a scoring algorithm that ranks vehicles by price, mileage and hardware generation for the best value.",
    highlights: [
      "Built a Chrome extension (Manifest V3) that decodes Tesla VINs automatically.",
      "Surfaces vehicles likely to carry HW4 hardware for shoppers who care about FSD-capable hardware.",
      "Implements a scoring algorithm that ranks vehicles by price, mileage and hardware generation for optimal value.",
    ],
    stack: ["JavaScript", "Chrome Extension", "Manifest V3", "VIN decoding"],
    accent: "tesla",
    mono: "Ti",
    preview: "extension",
    artifacts: ["tesla-vin-decoder"],
    askPrompt: "Walk me through the Tesla Inventory Analyzer.",
  },
  {
    slug: "tradepilot",
    name: "TradePilot",
    kind: "Web App · Open Source AI Hackathon",
    year: "2025",
    category: "Software",
    platform: "Next.js · TypeScript · Tailwind",
    blurb: "Free, open-source AI-powered trading journal for futures & prop-firm traders with live dashboards and analytics.",
    summary:
      "An open-source AI-powered trading journal with dashboards and analytics, started during the world’s largest AI hackathon and expanded for prop-firm and futures traders to replace $60/month paid journals.",
    highlights: [
      "Built an AI-powered trading journal with dashboards, expectancy, profit factor, and drawdown analytics.",
      "Shipped during the world’s largest AI hackathon and maintained open-source under AGPL v3.",
      "Next.js + TypeScript + Tailwind front end — source is public on GitHub.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind"],
    accent: "blue",
    mono: "Tp",
    preview: "dashboard",
    repo: "https://github.com/abrhamhabtu/trade-pilot",
    artifacts: ["tradepilot-journal"],
    askPrompt: "Tell me about TradePilot.",
  },
  {
    slug: "vacaymate",
    name: "VacayMate",
    kind: "Android App",
    year: "2024",
    category: "Software",
    platform: "Android",
    blurb: "Native Android trip planner with full CRUD, local persistence and scheduled notifications.",
    summary:
      "A native Android app built in Java with Room and SQLite — full create/read/update/delete, local data management and notifications.",
    highlights: [
      "Built a native Android app with full CRUD functionality.",
      "Local data management with Room on top of SQLite.",
      "Notifications to keep plans on schedule.",
    ],
    stack: ["Java", "Room", "SQLite", "Android"],
    accent: "green",
    mono: "Vm",
    preview: "mobile",
    artifacts: [],
    askPrompt: "Tell me about VacayMate.",
  },
  {
    slug: "fleet-ops",
    name: "Real-world Fleet Ops",
    kind: "Operations · 5+ years",
    year: "2018–now",
    category: "Operations",
    platform: "Operations",
    blurb: "Ran luxury and party-bus fleets across Las Vegas — GPS dispatch, route optimization, inspections, and a team of 10+ drivers.",
    summary:
      "The operating experience underneath everything else: luxury-fleet operations at Discreet Transportation, a party-bus and limousine fleet with 10+ drivers at Lion Transportation, thousands of Las Vegas rides, and production leadership at Tesla’s Gigafactory.",
    highlights: [
      "Manage daily luxury-fleet operations — scheduling, vehicle readiness and real-time dispatch across Las Vegas (Discreet Transportation, 2023–present).",
      "Oversaw a party-bus and limousine fleet with 10+ drivers; trained and onboarded drivers on dispatch tools and safety protocols (Lion Transportation, 2020–2023).",
      "Monitored vehicles over GPS and resolved delays and route conflicts in real time.",
      "Pre-shift inspections and detailed shift reports with process-improvement recommendations.",
    ],
    stack: ["Fleet Management", "Dispatch", "Route Optimization", "Safety Compliance", "CDL Class B"],
    accent: "clay",
    mono: "Fo",
    preview: "dispatch",
    artifacts: ["vegas-fleet-dispatch", "pre-shift-inspection"],
    askPrompt: "What did you do managing fleets at Lion Transportation?",
  },
];

export const PROJECT_FILTERS = ["All", "Agentic AI", "Software", "Operations"] as const;
export type ProjectFilter = (typeof PROJECT_FILTERS)[number];

export function getProject(slug: string | undefined): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export const GITHUB_PROFILE = PROFILE.github;
