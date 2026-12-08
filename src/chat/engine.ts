/**
 * Deterministic portfolio chat engine. No network, no model — intent matching
 * over Abrham's real portfolio data, rendered as rich blocks.
 *
 * Every factual statement here is drawn from `src/data/*` (which mirrors the
 * resume PDF and the original portfolio). Company tailoring maps Abrham's real
 * experience onto each company's general focus area; it makes no claims about
 * the companies themselves beyond that focus label.
 */
import { ARTIFACTS } from "../data/artifacts";
import { EDUCATION, EXPERIENCE, PROFILE, SKILLS, type Experience } from "../data/profile";
import { getProject, PROJECTS, type Project } from "../data/projects";
import {
  DEFAULT_CONTEXT,
  type Block,
  type ChatContext,
  type CompanyId,
  type Intent,
  type ModelId,
  type Reply,
} from "./types";

/* ---------------- Recruiter tailoring ---------------- */

export interface CompanyProfile {
  id: CompanyId;
  name: string;
  focus: string;
  angles: string[];
  pitch: string;
}

export const COMPANIES: Record<CompanyId, CompanyProfile> = {
  tesla: {
    id: "tesla",
    name: "Tesla",
    focus: "Robotaxi / FSD fleet operations and vehicle readiness",
    pitch: "Tesla is Abrham’s first choice — he has worked inside a Tesla factory, follows FSD closely, and built a tool around Tesla hardware.",
    angles: [
      "**Tesla Gigafactory (2018–2020):** promoted from Production Associate to Lead Production Associate within the first year — team coordination, training and safety procedures.",
      "**Tesla Inventory Analyzer:** a Chrome extension that decodes Tesla VINs to surface HW4 cars and rank inventory by price, mileage and hardware.",
      "**Fleet readiness:** pre-shift inspections, real-time dispatch and shift reporting on a Las Vegas luxury fleet today.",
    ],
  },
  waymo: {
    id: "waymo",
    name: "Waymo",
    focus: "Driverless ride-hailing fleet operations",
    pitch: "Ride-hailing operations is exactly the job Abrham has done by hand — from both the driver’s seat and the dispatch desk.",
    angles: [
      "**Rider-side service:** thousands of Uber/Lyft trips in Las Vegas with a 4.99+ rating.",
      "**Dispatch & GPS monitoring:** resolved delays and route conflicts in real time for a 10+ vehicle fleet.",
      "**Safety culture:** trained and onboarded drivers on dispatch tools, safety protocols and service expectations.",
    ],
  },
  zoox: {
    id: "zoox",
    name: "Zoox",
    focus: "Purpose-built robotaxi operations",
    pitch: "Abrham knows Las Vegas at street level and has run passenger fleets here for years.",
    angles: [
      "**Las Vegas street knowledge:** years of driving and dispatching around the Strip, Downtown, the airport and the convention corridors.",
      "**Passenger fleets:** party-bus, limousine and luxury fleets — passenger safety and guest experience, not just logistics.",
      "**Vehicle readiness:** pre-shift inspections and documented issues before anything is dispatched.",
    ],
  },
  cruise: {
    id: "cruise",
    name: "Cruise",
    focus: "Urban autonomous ride-hail operations",
    pitch: "Urban AV operations need people who have already handled the messy, real-time side of a city fleet.",
    angles: [
      "**Real-time operations:** live dispatch across a dense city, with GPS monitoring and on-the-fly re-routing.",
      "**Process improvement:** writes detailed shift reports with recommendations, not just logs.",
      "**Software:** M.S. in AI Software Engineering in progress, with shipped JavaScript, React/TypeScript and Java projects.",
    ],
  },
  aurora: {
    id: "aurora",
    name: "Aurora",
    focus: "Autonomous trucking and freight operations",
    pitch: "Commercial-vehicle discipline transfers directly: licensing, inspections and long shifts with attention on the road.",
    angles: [
      "**CDL Class B with passenger endorsement:** commercial-vehicle licensing and the compliance mindset that comes with it.",
      "**Inspection discipline:** documented pre-shift vehicle inspections every shift.",
      "**Endurance with attention:** extended 8–10+ hour shifts while tracking route conditions and service quality.",
    ],
  },
};

export const COMPANY_IDS = Object.keys(COMPANIES) as CompanyId[];

/* ---------------- Helpers ---------------- */

const SRC = {
  resume: "Resume PDF",
  experience: "Resume · Experience",
  projects: "Resume · Projects",
  education: "Resume · Education",
  skills: "Resume · Skills",
  certs: "Resume · Certifications & Licenses",
  about: "Portfolio · About letter",
};

function reply(intent: Intent, blocks: Block[], suggestions: string[], sources: string[], company: CompanyId | null = null): Reply {
  return { intent, blocks, suggestions, sources, company };
}

function expBlock(x: Experience): Block[] {
  return [
    { type: "heading", text: `${x.role} · ${x.org}` },
    { type: "kv", rows: [["Where", x.place], ["When", x.dates]] },
    { type: "list", items: x.points },
  ];
}

function projectFacts(p: Project): Block[] {
  const blocks: Block[] = [
    { type: "p", text: p.summary },
    { type: "list", items: p.highlights },
    { type: "projects", slugs: [p.slug] },
  ];
  const links = [{ label: `Open ${p.name}`, href: `/projects/${p.slug}` }];
  if (p.repo) links.push({ label: "Source on GitHub", href: p.repo });
  for (const a of p.artifacts) {
    links.push({
      label:
        a === "tesla-vin-decoder"
          ? "Try the VIN decoder"
          : a === "tradepilot-journal"
            ? "Try the journal widget"
            : a === "vegas-fleet-dispatch"
              ? "Run the dispatch sim"
              : a === "agent-office-floor"
                ? "Open Agent Office floor"
                : a === "relay-flow-builder"
                  ? "Test Relay DM flow"
                  : "Try the inspection report",
      href: `/artifacts/${a}`,
    });
  }
  if (p.artifacts.length > 0) blocks.push({ type: "artifacts", slugs: p.artifacts });
  blocks.push({ type: "links", links });
  return blocks;
}

function has(text: string, re: RegExp): boolean {
  return re.test(text);
}

export function detectCompany(text: string): CompanyId | null {
  const t = text.toLowerCase();
  for (const id of COMPANY_IDS) if (new RegExp(`\\b${id}\\b`).test(t)) return id;
  return null;
}

/* ---------------- Intent classification ---------------- */

export function classify(input: string): { intent: Intent; project?: Project; experience?: Experience; company?: CompanyId } {
  const t = input.toLowerCase().replace(/[’']/g, "'").trim();

  if (!t) return { intent: "fallback" };
  if (has(t, /^(hi|hello|hey|yo|sup|howdy|good (morning|afternoon|evening))\b[!. ]*$/) || has(t, /^(hi|hello|hey)( there| abrham)?[!. ]*$/)) return { intent: "greeting" };
  if (has(t, /^(thanks|thank you|thx|cheers|appreciate it)\b/)) return { intent: "thanks" };

  if (has(t, /check ?digit|checksum|iso ?3779|validate (a |the )?vin|how does (the )?vin/)) return { intent: "vin-check" };

  // Specific projects (by slug so ordering never breaks routing).
  if (has(t, /agent ?office|claude code|agentic|coding agents?|multi.?agent|\bbots?\b/)) return { intent: "project", project: getProject("agent-office") };
  if (has(t, /\brelay\b|manychat|instagram dm|comment.?to.?dm|flow builder/)) return { intent: "project", project: getProject("relay-dm") };
  if (has(t, /3d (strip|vegas|sim)|vegas.?google.?maps|23,?764|rail clearance/)) return { intent: "project", project: getProject("vegas-3d-sim") };
  if (has(t, /vegas fleet command|party.?bus.?ops|verizon reveal/)) return { intent: "project", project: getProject("vegas-fleet-command") };
  if (has(t, /\b(vin|vins|hw4|hw3|inventory analyzer|chrome extension|manifest v3)\b/)) return { intent: "project", project: getProject("tesla-inventory-analyzer") };
  if (has(t, /trade ?pilot|trading journal|hackathon/)) return { intent: "project", project: getProject("tradepilot") };
  if (has(t, /vacay ?mate|android/)) return { intent: "project", project: getProject("vacaymate") };

  // Specific experience.
  if (has(t, /gigafactory|production (line|associate)|\breno\b|(time|work(ed)?|job) at tesla|tesla (factory|production)/)) return { intent: "experience", experience: EXPERIENCE[2] };
  if (has(t, /\blion\b|party.?bus|limo/)) return { intent: "experience", experience: EXPERIENCE[1] };
  if (has(t, /discreet|luxury fleet|current (role|job)|right now|today/)) return { intent: "experience", experience: EXPERIENCE[0] };
  if (has(t, /\buber\b|\blyft\b|rideshare|ride-share|4\.99|\brating\b/)) return { intent: "experience", experience: EXPERIENCE[3] };

  if (has(t, /\b(salary|compensation|pay|rates?|comp)\b|how much (do|would) (you|he) (charge|cost|make)/)) return { intent: "compensation" };

  const company = detectCompany(t);
  if (company && has(t, /\b(why|fit|hire|role|team|join|work for|apply|tailor|recruit|pitch|match)\b/)) return { intent: "company-fit", company };

  if (has(t, /30.?second|tl;?dr|summary|summari[sz]e|short version|elevator|who (is|are) (abrham|you)|introduce|in a nutshell|quick intro/)) return { intent: "summary" };
  if (has(t, /\bdelays?\b|route conflict|conflicts?\b|go(es)? wrong|\blate\b|problem on the road|handle (a|an) /)) return { intent: "dispatch-approach" };
  if (has(t, /autonom|self.?driving|robotaxi|\bfsd\b|\bav\b|\bavs\b|driverless|missing .*skill/)) return { intent: "autonomy-fit", ...(company ? { company } : {}) };
  if (has(t, /this (site|portfolio|website)|how (was|is) (this|the site) built|built this|source code of/)) return { intent: "site" };
  if (has(t, /artifact|demo|simulat|interactive|proves? it|show me something|playground/)) return { intent: "artifacts" };
  if (has(t, /\b(resume|cv|pdf)\b/)) return { intent: "resume" };
  if (has(t, /certif|\bcdl\b|\baws\b|\bitil\b|licen[cs]e/)) return { intent: "certifications" };
  if (has(t, /degree|master|bachelor|\bwgu\b|school|stud(y|ying)|education|universit/)) return { intent: "education" };
  if (has(t, /\bcode\b|coding|program|stack|skills?|languages?|python|java\b|javascript|typescript|\bsql\b|react|engineer/)) return { intent: "skills" };
  if (has(t, /relocat|remote|move to|where .*(based|live)|located|location|las vegas/)) return { intent: "location" };
  if (has(t, /contact|email|e-mail|phone|call|reach|hire|hiring|interview|available|availability|get in touch|book/)) return { intent: "contact" };
  if (has(t, /fleet|dispatch|routing|route|drivers?|operations|\bops\b|gps|experience|work history|background/)) return { intent: "fleet" };
  if (has(t, /projects?|built|build|shipped|portfolio|apps?|work\b/)) return { intent: "projects" };
  if (company) return { intent: "company-fit", company };
  return { intent: "fallback" };
}

/* ---------------- Responses ---------------- */

const SUGGEST = {
  autonomy: "Why is Abrham a strong fit for autonomous vehicles?",
  projects: "What has Abrham built?",
  fleet: "Tell me about Abrham’s fleet operations experience.",
  contact: "How do I get in touch?",
  summary: "Give me the 30-second version of Abrham.",
  vin: "How does the VIN check digit work?",
  code: "How much can you really code?",
  demos: "Show me something that proves it.",
  education: "What are you studying now?",
  giga: "Tell me about your time at the Tesla Gigafactory.",
  resume: "Can I see the resume?",
  site: "What’s the stack behind this site?",
};

function companyFit(c: CompanyProfile): Reply {
  return reply(
    "company-fit",
    [
      { type: "callout", tone: "clay", title: `Tailored for ${c.name}`, text: `Focus area: ${c.focus}.` },
      { type: "p", text: c.pitch },
      { type: "list", items: c.angles },
      { type: "p", text: `Abrham is based in ${PROFILE.location} and looking for ${PROFILE.lookingFor}.` },
      {
        type: "links",
        links: [
          { label: "Email Abrham", href: `mailto:${PROFILE.email}?subject=${encodeURIComponent(`${c.name} — fleet / autonomy role`)}` },
          { label: "View resume", href: "/resume" },
        ],
      },
    ],
    [SUGGEST.demos, SUGGEST.code, SUGGEST.contact],
    [SRC.experience, SRC.projects, SRC.certs],
    c.id,
  );
}

function build(input: string, ctx: ChatContext): Reply {
  const c = classify(input);
  const exp0 = EXPERIENCE[0]!;
  const exp1 = EXPERIENCE[1]!;

  switch (c.intent) {
    case "greeting":
      return reply(
        "greeting",
        [
          { type: "p", text: `Hi — I’m the portfolio guide for **${PROFILE.name}**, a ${PROFILE.title.toLowerCase()} in ${PROFILE.location}. I answer from his resume and projects, nothing invented.` },
          { type: "p", text: "Ask about his fleet experience, the software he’s shipped, or why he’s chasing autonomy." },
        ],
        [SUGGEST.summary, SUGGEST.autonomy, SUGGEST.projects],
        [SRC.about],
      );

    case "thanks":
      return reply("thanks", [{ type: "p", text: `Anytime. If you want to keep the conversation going with Abrham himself, he’s at [${PROFILE.email}](mailto:${PROFILE.email}).` }], [SUGGEST.contact, SUGGEST.demos], [SRC.resume]);

    case "summary":
      return reply(
        "summary",
        [
          { type: "p", text: `**${PROFILE.name}** — ${PROFILE.title}, ${PROFILE.location}. ${PROFILE.tagline}` },
          {
            type: "list",
            items: [
              "**5+ years of real fleet operations** — luxury, party-bus and limousine fleets across Las Vegas; 10+ drivers managed.",
              "**Tesla Gigafactory** — promoted to Lead Production Associate within the first year (2018–2020).",
              "**Ships software** — a Tesla VIN-decoding Chrome extension, an AI trading journal (TradePilot), a native Android app.",
              "**Studying** — M.S. AI Software Engineering at WGU (expected 2027); B.S. Software Engineering (2025).",
              "**Certified** — CDL Class B (passenger), AWS Cloud Practitioner, ITIL v4.",
            ],
          },
          { type: "p", text: "Looking for fleet management, fleet software or AV operations roles — Tesla first, genuinely open to Waymo, Zoox and the rest of the field." },
        ],
        [SUGGEST.autonomy, SUGGEST.projects, SUGGEST.contact],
        [SRC.resume, SRC.about],
      );

    case "company-fit":
      return companyFit(COMPANIES[c.company ?? ctx.company ?? "tesla"]);

    case "autonomy-fit":
      return reply(
        "autonomy-fit",
        [
          { type: "p", text: "Self-driving isn’t only perception — someone has to **run the fleet**. Abrham has done exactly that, and now he writes the software for it." },
          {
            type: "list",
            items: [
              "**Dispatch & routing:** real-time dispatch across Las Vegas today; GPS monitoring and live route-conflict resolution for a 10+ vehicle fleet.",
              "**Vehicle readiness & safety:** pre-shift inspections, documented issues, CDL Class B with passenger endorsement, driver safety training.",
              "**Rider experience:** thousands of rideshare trips with a 4.99+ rating — he knows what a good ride feels like from the inside.",
              "**Manufacturing:** Lead Production Associate at Tesla’s Gigafactory.",
              "**Software:** VIN decoding, dashboards and mobile apps — plus an M.S. in AI Software Engineering in progress.",
            ],
          },
          { type: "callout", tone: "info", title: "See it, don’t just read it", text: "The dispatch simulator and the pre-shift inspection tool on this site are built around the workflows he runs for real." },
          { type: "artifacts", slugs: ["vegas-fleet-dispatch", "pre-shift-inspection"] },
        ],
        [SUGGEST.demos, SUGGEST.giga, SUGGEST.contact],
        [SRC.experience, SRC.certs, SRC.about],
      );

    case "project":
      return reply("project", projectFacts(c.project!), c.project!.slug === "tesla-inventory-analyzer" ? [SUGGEST.vin, SUGGEST.giga, SUGGEST.projects] : [SUGGEST.projects, SUGGEST.code, SUGGEST.contact], [SRC.projects]);

    case "vin-check":
      return reply(
        "vin-check",
        [
          { type: "p", text: "Every North American VIN carries a **check digit in position 9**. Letters are transliterated to numbers, each position is multiplied by a fixed weight, and the sum mod 11 is the check digit — with 10 written as `X`." },
          {
            type: "code",
            lang: "ts",
            caption: "From the VIN decoder artifact on this site",
            code: [
              "const WEIGHTS = [8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];",
              "",
              "function computeCheckDigit(vin: string): string {",
              "  let sum = 0;",
              "  for (let i = 0; i < 17; i++) sum += transliterate(vin[i]) * WEIGHTS[i];",
              "  const r = sum % 11;",
              "  return r === 10 ? \"X\" : String(r);",
              "}",
            ].join("\n"),
          },
          { type: "kv", title: "Tesla positions that matter", rows: [["1–3", "Manufacturer (WMI) — e.g. 5YJ, 7SA"], ["4", "Model — S, 3, X, Y"], ["10", "Model year — P = 2023, R = 2024, S = 2025"], ["11", "Plant — F = Fremont, A = Austin"]] },
          { type: "callout", tone: "clay", text: "HW3 vs HW4 isn’t encoded in the VIN — the extension and the demo treat it as a heuristic from model and year." },
          { type: "artifacts", slugs: ["tesla-vin-decoder"] },
        ],
        [SUGGEST.projects, SUGGEST.code],
        [SRC.projects],
      );

    case "experience": {
      const x = c.experience!;
      const sugg = x.id === "tesla" ? [SUGGEST.education, SUGGEST.autonomy] : [SUGGEST.fleet, SUGGEST.demos];
      return reply("experience", expBlock(x), sugg, [SRC.experience]);
    }

    case "fleet":
      return reply(
        "fleet",
        [
          { type: "p", text: "Five-plus years running real vehicles and real drivers in Las Vegas:" },
          ...expBlock(exp0),
          ...expBlock(exp1),
          { type: "p", text: "Before that: Lead Production Associate at Tesla’s Gigafactory, and thousands of rideshare trips at a 4.99+ rating." },
        ],
        [SUGGEST.giga, "How do you handle a delay or route conflict?", SUGGEST.demos],
        [SRC.experience],
      );

    case "dispatch-approach":
      return reply(
        "dispatch-approach",
        [
          { type: "p", text: "From his resume, the playbook he actually runs:" },
          {
            type: "list",
            ordered: true,
            items: [
              "**Watch it live** — monitor vehicle locations over GPS so delays surface before the customer calls.",
              "**Resolve in real time** — re-route, re-assign or re-sequence to clear the conflict.",
              "**Start clean** — pre-shift inspections catch vehicle issues before dispatch.",
              "**Close the loop** — document what happened in the shift report, with a process-improvement recommendation.",
            ],
          },
          { type: "p", text: "The dispatch simulator lets you feel the trade-off between always sending the nearest car and balancing work across the fleet." },
          { type: "artifacts", slugs: ["vegas-fleet-dispatch"] },
        ],
        [SUGGEST.autonomy, SUGGEST.contact],
        [SRC.experience],
      );

    case "education":
      return reply(
        "education",
        [
          { type: "kv", title: "Education", rows: EDUCATION.map((e) => [e.degree, `${e.school} · ${e.dates}`] as [string, string]) },
          { type: "p", text: "Both degrees are online through Western Governors University, completed alongside full-time fleet work." },
        ],
        [SUGGEST.code, SUGGEST.projects],
        [SRC.education],
      );

    case "certifications":
      return reply(
        "certifications",
        [
          { type: "kv", title: "Certifications & licenses", rows: [["CDL", "Class B with Passenger Endorsement"], ["AWS", "Cloud Practitioner"], ["Axelos", "ITIL v4"]] },
          { type: "p", text: "The CDL is the operations credential; AWS and ITIL cover the cloud and service-management side." },
        ],
        [SUGGEST.fleet, SUGGEST.code],
        [SRC.certs],
      );

    case "skills":
      return reply(
        "skills",
        [
          { type: "p", text: "Yes — and he ships. Three projects, three different platforms:" },
          { type: "projects", slugs: ["tesla-inventory-analyzer", "tradepilot", "vacaymate"] },
          {
            type: "kv",
            title: "Toolkit",
            rows: [
              ["Languages", "Python · Java · JavaScript · SQL"],
              ["Front end", "React · TypeScript · Tailwind"],
              ["Mobile", "Android · Room · SQLite"],
              ["Platform", "Chrome Extensions (Manifest V3) · Git"],
              ["Also", "Data analysis · Troubleshooting"],
            ],
          },
          { type: "p", text: "He’s completing an M.S. in AI Software Engineering at WGU (expected 2027) after a B.S. in Software Engineering." },
        ],
        [SUGGEST.vin, SUGGEST.site, SUGGEST.demos],
        [SRC.skills, SRC.projects, SRC.education],
      );

    case "projects":
      return reply(
        "projects",
        [
          { type: "p", text: "Here’s what Abrham has built — software and operations:" },
          { type: "projects", slugs: PROJECTS.map((p) => p.slug) },
          { type: "links", links: [{ label: "Browse all projects", href: "/projects" }, { label: "Open the artifacts", href: "/artifacts" }] },
        ],
        [SUGGEST.vin, "Tell me about TradePilot.", SUGGEST.demos],
        [SRC.projects],
      );

    case "artifacts":
      return reply(
        "artifacts",
        [
          { type: "p", text: `${ARTIFACTS.length} working artifacts live on this site — click any card to open it right beside this chat:` },
          { type: "artifacts", slugs: ARTIFACTS.map((a) => a.slug) },
        ],
        [SUGGEST.autonomy, SUGGEST.code],
        [SRC.experience, SRC.projects],
      );

    case "resume":
      return reply(
        "resume",
        [
          { type: "p", text: "The one-page resume covers education, skills, experience, projects and certifications." },
          { type: "artifacts", slugs: ["resume"] },
          { type: "links", links: [{ label: "Open the resume", href: "/resume" }, { label: "Download PDF", href: PROFILE.resumePdf }] },
        ],
        [SUGGEST.summary, SUGGEST.contact],
        [SRC.resume],
      );

    case "location":
      return reply(
        "location",
        [
          { type: "p", text: `Abrham is based in **${PROFILE.location}**, where he has run fleets since 2020.` },
          { type: "p", text: `For questions about relocation, remote work or start dates, ask him directly — [${PROFILE.email}](mailto:${PROFILE.email}).` },
        ],
        [SUGGEST.contact, SUGGEST.autonomy],
        [SRC.experience],
      );

    case "contact":
      return reply(
        "contact",
        [
          { type: "p", text: "The fastest way to reach Abrham is email." },
          { type: "kv", rows: [["Email", PROFILE.email], ["Phone", PROFILE.phone], ["Based", PROFILE.location], ["GitHub", "github.com/abrhamhabtu"]] },
          {
            type: "links",
            links: [
              { label: "Email Abrham", href: `mailto:${PROFILE.email}` },
              { label: "Book a call (email)", href: `mailto:${PROFILE.email}?subject=${encodeURIComponent("Request a call with Abrham")}` },
              { label: "GitHub", href: PROFILE.github },
            ],
          },
        ],
        [SUGGEST.summary, SUGGEST.resume],
        [SRC.resume],
      );

    case "site":
      return reply(
        "site",
        [
          { type: "p", text: "This portfolio is a hand-built **Vite + React 19 + strict TypeScript** app — no backend and no AI API. The chat you’re using is a deterministic intent engine over Abrham’s real resume data." },
          {
            type: "kv",
            rows: [
              ["Routing", "react-router with clean URLs, route-level code splitting"],
              ["Rendering", "Every route prerendered to static HTML at build time, then hydrated"],
              ["Styling", "Hand-written CSS design tokens with @layer, color-mix() and light-dark()"],
              ["Artifacts", "Pure TypeScript cores (dispatch sim, VIN decoder, journal metrics) with unit tests"],
            ],
          },
          { type: "p", text: "The design is inspired by [Eliott Baylot](https://eliottbaylot.com/)’s Claude-style portfolio, reimagined for autonomous fleets." },
          { type: "links", links: [{ label: "Portfolio source", href: PROFILE.portfolioRepo }, { label: "About this site", href: "/about" }] },
        ],
        [SUGGEST.code, SUGGEST.demos],
        [SRC.about],
      );

    case "compensation":
      return reply(
        "compensation",
        [{ type: "p", text: `That’s a conversation for Abrham directly — email [${PROFILE.email}](mailto:${PROFILE.email}) with the role and he’ll get back to you.` }],
        [SUGGEST.contact, SUGGEST.summary],
        [SRC.resume],
      );

    case "fallback":
    default:
      return reply(
        "fallback",
        [
          { type: "p", text: "I only answer from Abrham’s portfolio, so I don’t have a good answer for that one. Try one of these — or reach him directly." },
          { type: "links", links: [{ label: "Email Abrham", href: `mailto:${PROFILE.email}` }, { label: "Projects", href: "/projects" }, { label: "Resume", href: "/resume" }] },
        ],
        [SUGGEST.summary, SUGGEST.autonomy, SUGGEST.projects, SUGGEST.fleet],
        [],
      );
  }
}

/* ---------------- Model & recruiter post-processing ---------------- */

export const MODEL_LABELS: Record<ModelId, { label: string; hint: string }> = {
  "fsd-v13": { label: "FSD v13", hint: "Full answers with rich cards" },
  autopilot: { label: "Autopilot", hint: "Short and to the point" },
  shadow: { label: "Shadow Mode", hint: "Shows where every answer came from" },
};

export const EFFORT_LABELS: Record<ChatContext["effort"], { label: string; hint: string; charsPerTick: number }> = {
  city: { label: "City", hint: "Careful, unhurried streaming", charsPerTick: 3 },
  highway: { label: "Highway", hint: "Balanced", charsPerTick: 7 },
  track: { label: "Track mode", hint: "Ludicrously fast", charsPerTick: 24 },
};

function applyModel(r: Reply, model: ModelId): Reply {
  if (model === "autopilot") {
    const blocks: Block[] = [];
    for (const b of r.blocks) {
      if (b.type === "code" || b.type === "heading") continue;
      if (b.type === "list") blocks.push({ ...b, items: b.items.slice(0, 3) });
      else if (b.type === "kv") blocks.push({ ...b, rows: b.rows.slice(0, 4) });
      else blocks.push(b);
      if (blocks.length >= 3) break;
    }
    return { ...r, blocks };
  }
  if (model === "shadow" && r.sources.length) {
    return { ...r, blocks: [...r.blocks, { type: "callout", tone: "info", title: "Shadow mode · sources", text: `Intent \`${r.intent}\` · ${r.sources.join(" · ")}` }] };
  }
  return r;
}

function applyRecruiter(r: Reply, ctx: ChatContext): Reply {
  if (ctx.mode !== "recruiter" || !ctx.company || r.intent === "company-fit") return r;
  const c = COMPANIES[ctx.company];
  const angle = c.angles[0]!;
  return {
    ...r,
    company: c.id,
    blocks: [{ type: "callout", tone: "clay", title: `Recruiter mode · ${c.name}`, text: `Most relevant for ${c.focus.toLowerCase()}: ${angle}` }, ...r.blocks],
    suggestions: [`Why is Abrham a fit for ${c.name}?`, ...r.suggestions.filter((s) => !s.includes(c.name))].slice(0, 4),
  };
}

/** Main entry point: deterministic reply for a user message in a given context. */
export function respond(input: string, context: Partial<ChatContext> = {}): Reply {
  const ctx: ChatContext = { ...DEFAULT_CONTEXT, ...context };
  return applyModel(applyRecruiter(build(input, ctx), ctx), ctx.model);
}

/* ---------------- Utilities used by the UI ---------------- */

/** Plain-text length of a reply — drives the streaming animation. */
export function replyLength(r: Reply): number {
  return r.blocks.reduce((n, b) => n + blockLength(b), 0);
}

export function blockLength(b: Block): number {
  switch (b.type) {
    case "p":
    case "heading":
      return b.text.length;
    case "list":
      return b.items.reduce((n, i) => n + i.length, 0);
    case "kv":
      return b.rows.reduce((n, [k, v]) => n + k.length + v.length, 0) + (b.title?.length ?? 0);
    case "code":
      return b.code.length;
    case "callout":
      return b.text.length + (b.title?.length ?? 0);
    case "links":
      return b.links.reduce((n, l) => n + l.label.length, 0);
    case "projects":
    case "artifacts":
      return 60 * b.slugs.length;
  }
}

/** Title for a new thread from its first question. */
export function titleFrom(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim().replace(/[?.!]+$/, "");
  if (clean.length <= 48) return clean.charAt(0).toUpperCase() + clean.slice(1);
  const cut = clean.slice(0, 46);
  return cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : 46).replace(/[,;:]$/, "") + "…";
}

export { SKILLS };
