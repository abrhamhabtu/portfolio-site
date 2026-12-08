const PROFILE = {
  name: "Abrham Habtu",
  title: "Fleet Operations Leader & Software Engineer",
  tagline: "I’ve run vehicle fleets in the real world. Now I build the software to automate them.",
  location: "Las Vegas, NV",
  email: "abrhamhabtu@gmail.com",
  phone: "775-297-6163",
  initials: "AH",
};

// The "starred" / featured projects — these become sidebar stars + project cards.
const PROJECTS = [
  {
    id: "tesla-inventory-analyzer",
    name: "Tesla Inventory Analyzer",
    kind: "Chrome Extension · Manifest V3",
    year: "2025",
    blurb: "Decodes Tesla VINs automatically to surface HW4 vehicles, then ranks inventory by price, mileage and hardware generation.",
    tags: ["JavaScript", "Chrome Extension", "VIN decoding"],
    accent: "tesla", mono: "Ti",
  },
  {
    id: "tradepilot",
    name: "TradePilot",
    kind: "Web App · AI hackathon",
    year: "2025",
    blurb: "AI-powered trading journal with live dashboards and analytics. Built in the world’s largest AI hackathon.",
    tags: ["React", "TypeScript", "Tailwind"],
    accent: "blue", mono: "Tp",
  },
  {
    id: "vacaymate",
    name: "VacayMate",
    kind: "Android App",
    year: "2024",
    blurb: "Native Android trip planner with full CRUD, local persistence and scheduled notifications.",
    tags: ["Java", "Room", "SQLite"],
    accent: "green", mono: "Vm",
  },
  {
    id: "fleet-ops",
    name: "Real-world Fleet Ops",
    kind: "Operations · 5+ years",
    year: "2018–now",
    blurb: "Ran luxury and party-bus fleets across Las Vegas — GPS dispatch, route optimization, inspections, and a team of 10+ drivers.",
    tags: ["Fleet Mgmt", "Dispatch", "Routing"],
    accent: "clay", mono: "Fo",
  },
];

const EXPERIENCE = [
  {
    org: "Discreet Transportation",
    role: "Fleet Operations Manager / Lead Driver",
    place: "Las Vegas, NV",
    dates: "May 2023 – Present",
    points: [
      "Manage daily operations of a luxury fleet — scheduling, vehicle readiness and real-time dispatch across Las Vegas.",
      "Run extended 8–10+ hour shifts while tracking route conditions and service quality.",
      "Conduct pre-shift inspections and write detailed shift reports with process-improvement recommendations.",
    ],
  },
  {
    org: "Lion Transportation, LLC",
    role: "Operations Manager / Fleet Supervisor",
    place: "Las Vegas, NV",
    dates: "May 2020 – Jul 2023",
    points: [
      "Oversaw a party-bus and limousine fleet, managing 10+ drivers and vehicles.",
      "Trained and onboarded drivers on dispatch tools, safety protocols and service expectations.",
      "Monitored vehicle locations over GPS and resolved delays and route conflicts in real time.",
    ],
  },
  {
    org: "Tesla — Gigafactory",
    role: "Lead Production Associate",
    place: "Reno, NV",
    dates: "Mar 2018 – Apr 2020",
    points: [
      "Promoted from Production Associate to Lead within the first year — owning team coordination and training.",
      "Operated across multiple production stations, holding the line on manufacturing instructions and safety.",
    ],
  },
  {
    org: "Uber / Lyft",
    role: "Professional Driver · 4.99★",
    place: "Las Vegas, NV",
    dates: "Apr 2020 – Jun 2024",
    points: [
      "Completed thousands of rides, building deep intuition for Las Vegas traffic, navigation and live route optimization.",
    ],
  },
];

const EDUCATION = [
  { school: "Western Governors University", degree: "M.S. AI Software Engineering", dates: "2025 – 2027 (expected)" },
  { school: "Western Governors University", degree: "B.S. Software Engineering", dates: "2023 – 2025" },
];

const SKILLS = {
  "Engineering": ["Python", "Java", "JavaScript", "SQL", "Git", "Data Analysis"],
  "Fleet & Operations": ["Fleet Management", "Route Optimization", "Dispatch Coordination", "Vehicle Inspection", "Safety Compliance"],
  "Certifications": ["CDL Class B (Passenger)", "AWS Cloud Practitioner", "ITIL v4"],
};

// Quick-action pills under the composer (home).
const HOME_PILLS = [
  { label: "Why autonomous fleets", icon: "spark", prompt: "Why is Abrham a strong fit for autonomous vehicles?" },
  { label: "About Abrham", icon: "user", view: "about" },
  { label: "The work", icon: "folder", view: "projects" },
  { label: "Hire me", icon: "phone", view: "contact" },
];

// Suggested portfolio conversations.
const RECENTS = [
  { title: "Why fleet ops is the missing AV skill", prompt: "Why is fleet-operations experience valuable for autonomous vehicles?" },
  { title: "Decoding Tesla VINs to find HW4 cars", prompt: "Walk me through the Tesla Inventory Analyzer." },
  { title: "From the Gigafactory floor to code", prompt: "Tell me about your time at the Tesla Gigafactory." },
  { title: "Routing 10+ drivers across Las Vegas", prompt: "What did you do managing fleets at Lion Transportation?" },
  { title: "Can you actually code?", prompt: "How much can you really code?" },
];

export { PROFILE, PROJECTS, EXPERIENCE, EDUCATION, SKILLS, HOME_PILLS, RECENTS };
