/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const DEFAULT_SITE_URL = "https://abrhamhabtu.com";

/** Canonical origin used for canonical URLs, OG tags, sitemap, robots and llms.txt. */
export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = (env.SITE_URL || env.VITE_SITE_URL || DEFAULT_SITE_URL).trim();
  return raw.replace(/\/+$/, "");
}

export default defineConfig({
  plugins: [react()],
  define: {
    __SITE_URL__: JSON.stringify(resolveSiteUrl()),
  },
  build: {
    manifest: true,
    // Keep fonts and other assets as files so the CSP never needs `data:` fonts.
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf|pdf)$/.test(file) ? false : undefined),
    target: "es2022",
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
