/** Canonical site origin (no trailing slash). Configure with SITE_URL or VITE_SITE_URL at build time. */
export const SITE_URL: string = typeof __SITE_URL__ === "string" ? __SITE_URL__ : "https://abrhamhabtu.com";

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path === "/" ? "" : path.replace(/\/+$/, "");
  return SITE_URL + (clean.startsWith("/") || clean === "" ? clean : "/" + clean);
}
