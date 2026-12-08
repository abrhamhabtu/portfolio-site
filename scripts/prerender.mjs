import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const ssrEntry = path.join(root, "dist-ssr", "entry-server.js");

const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
const manifestPath = path.join(distDir, ".vite", "manifest.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};

const server = await import(pathToFileURL(ssrEntry).href);
const routes = server.allPrerenderRoutes();

function modulePreloadsFor(files) {
  const seen = new Set();
  const tags = [];
  for (const file of files) {
    const entry = manifest[file];
    if (!entry) continue;
    const href = "/" + entry.file;
    if (!seen.has(href)) {
      seen.add(href);
      tags.push(`<link rel="modulepreload" href="${href}" />`);
    }
    for (const css of entry.css || []) {
      const chref = "/" + css;
      if (!seen.has(chref)) {
        seen.add(chref);
        tags.push(`<link rel="stylesheet" href="${chref}" />`);
      }
    }
  }
  return tags.join("\n    ");
}

for (const route of routes) {
  const { html: rawHtml, head, moduleFiles } = await server.render(route.path);
  // Hoist any leading React 19 SSR <link rel="preload" .../> tags out of #root into <head>
  const hoistedPreloads = [];
  const html = rawHtml.replace(/^(?:<link\b[^>]*rel="preload"[^>]*\/?>)+/, (match) => {
    hoistedPreloads.push(match);
    return "";
  });
  const preloads = [modulePreloadsFor(moduleFiles), ...hoistedPreloads].filter(Boolean).join("\n    ");
  const combinedHead = preloads ? `${head}\n    ${preloads}` : head;
  const page = template
    .replace("<!--app-head-->", combinedHead)
    .replace(
      '<div id="root"><!--app-html--></div>',
      `<div id="root" data-prerendered="true" data-prerendered-path="${route.path}">${html}</div>`,
    );

  let outFile;
  if (route.path === "/") {
    outFile = path.join(distDir, "index.html");
  } else if (route.path === "/404") {
    outFile = path.join(distDir, "404.html");
  } else {
    const dir = path.join(distDir, route.path.slice(1));
    fs.mkdirSync(dir, { recursive: true });
    outFile = path.join(dir, "index.html");
  }
  fs.writeFileSync(outFile, page, "utf8");
}

// Generate sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const sitemapUrls = routes
  .filter((r) => r.sitemap)
  .map((r) => {
    const loc = server.canonicalFor(r);
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${(r.priority ?? 0.5).toFixed(1)}</priority>\n  </url>`;
  })
  .join("\n");

fs.writeFileSync(
  path.join(distDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  "utf8",
);

// Generate robots.txt
fs.writeFileSync(
  path.join(distDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${server.absoluteUrl("/sitemap.xml")}\n`,
  "utf8",
);

// Generate llms.txt
const llms = [
  `# ${server.PROFILE.name}`,
  "",
  `> ${server.PROFILE.title} in ${server.PROFILE.location}. ${server.PROFILE.tagline}`,
  "",
  "## Key pages",
  ...routes
    .filter((r) => r.sitemap && !r.path.startsWith("/chats/"))
    .map((r) => `- [${r.title.replace(" · Abrham Habtu", "")}](${server.canonicalFor(r)}): ${r.description}`),
  "",
  "## Contact",
  `- Email: ${server.PROFILE.email}`,
  `- GitHub: ${server.PROFILE.github}`,
  `- Resume PDF: ${server.absoluteUrl(server.PROFILE.resumePdf)}`,
  "",
].join("\n");
fs.writeFileSync(path.join(distDir, "llms.txt"), llms, "utf8");

// Clean temporary SSR bundle
fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });

console.log(`Prerendered ${routes.length} routes + sitemap.xml, robots.txt, llms.txt`);
