import { ARTIFACTS, getArtifact } from "../data/artifacts";
import { EDUCATION, PROFILE, SKILLS } from "../data/profile";
import { PROJECTS, getProject } from "../data/projects";
import { SEED_SPECS } from "../chat/seeds";
import { SITE_URL, absoluteUrl } from "../lib/site";

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** Index in sitemap / emit a static HTML file at build time. */
  prerender: boolean;
  sitemap: boolean;
  priority?: number;
  noindex?: boolean;
  ogType?: "website" | "profile" | "article";
}

const SUFFIX = " · Abrham Habtu";
const DEFAULT_DESCRIPTION =
  "Abrham Habtu is a Las Vegas fleet operations leader and software engineer building toward autonomous fleets. Explore his projects, interactive artifacts and resume.";

export const STATIC_ROUTES: RouteMeta[] = [
  { path: "/", title: "Abrham Habtu — Fleet Operations Leader & Software Engineer", description: DEFAULT_DESCRIPTION, prerender: true, sitemap: true, priority: 1, ogType: "profile" },
  { path: "/chats", title: "Chats" + SUFFIX, description: "Case-study conversations about Abrham Habtu’s fleet operations experience, software projects and fit for autonomous-vehicle roles.", prerender: true, sitemap: true, priority: 0.6 },
  { path: "/projects", title: "Projects" + SUFFIX, description: "Software and operations work by Abrham Habtu: Tesla Inventory Analyzer, TradePilot, VacayMate and five-plus years of real-world fleet operations.", prerender: true, sitemap: true, priority: 0.9 },
  { path: "/artifacts", title: "Artifacts" + SUFFIX, description: "Interactive demos by Abrham Habtu: a Las Vegas fleet dispatch simulator, a Tesla VIN decoder, a pre-shift inspection report, a trading-journal widget and his resume.", prerender: true, sitemap: true, priority: 0.9 },
  { path: "/customize", title: "Customize — Sticker Abrham’s laptop" + SUFFIX, description: "Drag Abrham Habtu’s real skills, certifications and fleet strengths onto a laptop lid and generate a “How Abrham fits your team” role-fit card.", prerender: true, sitemap: true, priority: 0.5 },
  { path: "/about", title: "About" + SUFFIX, description: "A letter from Abrham Habtu: fleet operations leader in Las Vegas, former Tesla Gigafactory lead, software engineer studying AI — chasing autonomous fleets.", prerender: true, sitemap: true, priority: 0.8, ogType: "profile" },
  { path: "/resume", title: "Resume" + SUFFIX, description: "Abrham Habtu’s resume: fleet operations at Discreet Transportation and Lion Transportation, Tesla Gigafactory, WGU software engineering degrees, CDL Class B, AWS and ITIL v4.", prerender: true, sitemap: true, priority: 0.9 },
];

export function projectMeta(slug: string): RouteMeta | null {
  const p = getProject(slug);
  if (!p) return null;
  return { path: `/projects/${p.slug}`, title: `${p.name}${SUFFIX}`, description: `${p.blurb} ${p.kind}, ${p.year}.`, prerender: true, sitemap: true, priority: 0.7, ogType: "article" };
}

export function artifactMeta(slug: string): RouteMeta | null {
  const a = getArtifact(slug);
  if (!a) return null;
  return { path: `/artifacts/${a.slug}`, title: `${a.title}${SUFFIX}`, description: `${a.blurb} ${a.demoLabel}.`, prerender: true, sitemap: true, priority: 0.7, ogType: "article" };
}

export function chatMeta(id: string): RouteMeta | null {
  const seed = SEED_SPECS.find((s) => s.id === id);
  if (!seed) return null;
  return { path: `/chats/${seed.id}`, title: `${seed.title}${SUFFIX}`, description: `A case-study conversation: “${seed.prompts[0]}” — answered from Abrham Habtu’s real resume and projects.`, prerender: true, sitemap: true, priority: 0.5, ogType: "article" };
}

export const NOT_FOUND_META: RouteMeta = {
  path: "/404",
  title: "Page not found" + SUFFIX,
  description: "This page doesn’t exist. Head back to Abrham Habtu’s portfolio.",
  prerender: true,
  sitemap: false,
  noindex: true,
};

export const CHAT_FALLBACK_META: RouteMeta = {
  path: "/chats",
  title: "Chat" + SUFFIX,
  description: DEFAULT_DESCRIPTION,
  prerender: false,
  sitemap: false,
  noindex: true,
};

/** Every URL that ships as its own prerendered HTML file. */
export function allPrerenderRoutes(): RouteMeta[] {
  return [
    ...STATIC_ROUTES,
    ...PROJECTS.map((p) => projectMeta(p.slug)!),
    ...ARTIFACTS.map((a) => artifactMeta(a.slug)!),
    ...SEED_SPECS.map((s) => chatMeta(s.id)!),
    NOT_FOUND_META,
  ];
}

export function normalizePath(pathname: string): string {
  const p = pathname.split(/[?#]/)[0] || "/";
  return p.length > 1 ? p.replace(/\/+$/, "") : "/";
}

/** Resolves metadata for any URL — used by both the prerenderer and client-side navigation. */
export function metaForPath(pathname: string): RouteMeta {
  const path = normalizePath(pathname);
  const exact = STATIC_ROUTES.find((r) => r.path === path);
  if (exact) return exact;
  const project = path.match(/^\/projects\/([^/]+)$/);
  if (project) return projectMeta(project[1]!) ?? NOT_FOUND_META;
  const artifact = path.match(/^\/artifacts\/([^/]+)$/);
  if (artifact) return artifactMeta(artifact[1]!) ?? NOT_FOUND_META;
  const chat = path.match(/^\/chats\/([^/]+)$/);
  if (chat) return chatMeta(chat[1]!) ?? { ...CHAT_FALLBACK_META, path };
  return NOT_FOUND_META;
}

export function canonicalFor(meta: RouteMeta): string {
  return absoluteUrl(meta.path === "/404" ? "/" : meta.path);
}

/* ---------------- Head rendering (prerender) ---------------- */

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function jsonLd(): object {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: PROFILE.name,
        jobTitle: PROFILE.title,
        description: PROFILE.tagline,
        url: SITE_URL + "/",
        image: absoluteUrl(PROFILE.portrait),
        email: `mailto:${PROFILE.email}`,
        telephone: "+1-" + PROFILE.phone,
        address: { "@type": "PostalAddress", addressLocality: "Las Vegas", addressRegion: "NV", addressCountry: "US" },
        alumniOf: { "@type": "CollegeOrUniversity", name: EDUCATION[1]!.school },
        hasCredential: SKILLS.Certifications.map((name) => ({ "@type": "EducationalOccupationalCredential", name })),
        knowsAbout: [...SKILLS.Engineering.slice(0, 6), ...SKILLS["Fleet & Operations"], "Autonomous vehicle operations"],
        sameAs: [PROFILE.github],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL + "/",
        name: `${PROFILE.name} — Portfolio`,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en-US",
        author: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };
}

export function renderHeadTags(meta: RouteMeta): string {
  const canonical = canonicalFor(meta);
  const image = absoluteUrl("/og-image.png");
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? `<meta name="robots" content="noindex" />` : `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="${meta.ogType ?? "website"}" />`,
    `<meta property="og:site_name" content="${esc(PROFILE.name)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(PROFILE.name + " — " + PROFILE.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, "\\u003c")}</script>`,
  ];
  return tags.join("\n    ");
}
