import { PROFILE } from "./profile";

export type ProjectCategory = "Software" | "Operations";
export type ProjectPreview = "extension" | "dashboard" | "mobile" | "dispatch";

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
  /** Public source link — only TradePilot has a public repository. */
  repo?: string;
  /** Related interactive artifacts on this site. */
  artifacts: string[];
  askPrompt: string;
}

export const PROJECTS: Project[] = [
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
    kind: "Web App · AI hackathon",
    year: "2025",
    category: "Software",
    platform: "Web App",
    blurb: "AI-powered trading journal with live dashboards and analytics. Built in the world’s largest AI hackathon.",
    summary:
      "An AI-powered trading journal with dashboards and analytics, built with React, TypeScript and Tailwind during the world’s largest AI hackathon. The source is public on GitHub.",
    highlights: [
      "Built an AI-powered trading journal with dashboards and analytics.",
      "Shipped during the world’s largest AI hackathon.",
      "React + TypeScript + Tailwind front end — the source is public on GitHub.",
    ],
    stack: ["React", "TypeScript", "Tailwind"],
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

export const PROJECT_FILTERS = ["All", "Software", "Operations"] as const;
export type ProjectFilter = (typeof PROJECT_FILTERS)[number];

export function getProject(slug: string | undefined): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export const GITHUB_PROFILE = PROFILE.github;
