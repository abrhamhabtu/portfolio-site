/**
 * Single source of truth for Abrham's facts. Everything here comes from the
 * baseline portfolio (`src/data.js`, `src/panels.jsx`) and the resume PDF.
 * Do not add facts that are not in those sources.
 */

export const PROFILE = {
  name: "Abrham Habtu",
  firstName: "Abrham",
  title: "Fleet Operations Leader & Software Engineer",
  shortTitle: "Fleet Ops Leader & Software Engineer",
  track: "Autonomy track",
  tagline: "I’ve run vehicle fleets in the real world. Now I build the software to automate them.",
  location: "Las Vegas, NV",
  email: "abrhamhabtu@gmail.com",
  phone: "775-297-6163",
  phoneHref: "tel:+17752976163",
  initials: "AH",
  github: "https://github.com/abrhamhabtu",
  portfolioRepo: "https://github.com/abrhamhabtu/portfolio-site",
  resumePdf: "/abrham-habtu-resume.pdf",
  portrait: "/abrham-cutout.png",
  targets: ["Tesla", "Waymo", "Zoox"],
  lookingFor: "a role where operations meet autonomy — fleet management, fleet software, or AV operations",
} as const;

export interface Experience {
  id: string;
  org: string;
  shortOrg: string;
  role: string;
  place: string;
  dates: string;
  start: string; // YYYY-MM
  end: string | null; // null = present
  points: string[];
}

export const EXPERIENCE: Experience[] = [
  {
    id: "discreet",
    org: "Discreet Transportation",
    shortOrg: "Discreet Transportation",
    role: "Fleet Operations Manager / Lead Driver",
    place: "Las Vegas, NV",
    dates: "May 2023 – Present",
    start: "2023-05",
    end: null,
    points: [
      "Manage daily operations of a luxury fleet — scheduling, vehicle readiness and real-time dispatch across Las Vegas.",
      "Run extended 8–10+ hour shifts while tracking route conditions and service quality.",
      "Conduct pre-shift inspections, document issues, and write detailed shift reports with process-improvement recommendations.",
    ],
  },
  {
    id: "lion",
    org: "Lion Transportation, LLC",
    shortOrg: "Lion Transportation",
    role: "Operations Manager / Fleet Supervisor",
    place: "Las Vegas, NV",
    dates: "May 2020 – Jul 2023",
    start: "2020-05",
    end: "2023-07",
    points: [
      "Oversaw a party-bus and limousine fleet, managing a team of 10+ drivers and vehicles across Las Vegas.",
      "Trained and onboarded new drivers on dispatch tools, safety protocols and customer-service expectations.",
      "Monitored vehicle locations over GPS and proactively resolved delays and route conflicts in real time.",
    ],
  },
  {
    id: "tesla",
    org: "Tesla — Gigafactory",
    shortOrg: "Tesla Gigafactory",
    role: "Lead Production Associate",
    place: "Reno, NV",
    dates: "Mar 2018 – Apr 2020",
    start: "2018-03",
    end: "2020-04",
    points: [
      "Advanced from Production Associate to Lead within the first year — taking on team coordination and employee training.",
      "Operated across multiple production stations, ensuring adherence to manufacturing instructions and safety procedures.",
    ],
  },
  {
    id: "rideshare",
    org: "Uber / Lyft",
    shortOrg: "Uber / Lyft",
    role: "Professional Driver · 4.99★ rating",
    place: "Las Vegas, NV",
    dates: "Apr 2020 – Jun 2024",
    start: "2020-04",
    end: "2024-06",
    points: [
      "Completed thousands of rides, building deep expertise in Las Vegas traffic patterns, navigation and real-time route optimization.",
    ],
  },
];

export interface Education {
  school: string;
  degree: string;
  short: string;
  dates: string;
}

export const EDUCATION: Education[] = [
  { school: "Western Governors University", degree: "M.S. AI Software Engineering", short: "M.S. AI SWE", dates: "2025 – 2027 (expected)" },
  { school: "Western Governors University", degree: "B.S. Software Engineering", short: "B.S. SWE", dates: "2023 – 2025" },
];

export const SKILLS = {
  Engineering: ["Python", "Java", "JavaScript", "SQL", "Git", "Data Analysis", "Troubleshooting", "MS Office Suite"],
  "Fleet & Operations": ["Fleet Management", "Route Optimization", "Dispatch Coordination", "Vehicle Inspection", "Safety Compliance"],
  Certifications: ["CDL Class B (Passenger endorsement)", "AWS Cloud Practitioner", "ITIL v4 (Axelos)"],
} as const satisfies Record<string, readonly string[]>;

/** Stack used across shipped projects (from the resume's project lines). */
export const PROJECT_STACK = ["React", "TypeScript", "Tailwind", "Chrome Extension (Manifest V3)", "Java", "Room", "SQLite"] as const;
