# Abrham Habtu — Portfolio v2

Production-ready React 19 + TypeScript + Vite 8 portfolio for Abrham Habtu (Fleet Operations Leader & Software Engineer in Las Vegas, NV), inspired by [Eliott Baylot](https://eliottbaylot.com/).

## Features
- **Chat-first portfolio workspace**: Collapsible sidebar, time-aware serif greeting, peeking portrait (`Portrait` swap-in ready for a transparent cutout), Recruiter Mode company tailoring, playful FSD v13 / Track mode selector, Voice Briefing modal (Web Speech API + scripted fallback + Web Audio launch chime), and `localStorage`-persisted chat threads with search, star, rename, and delete.
- **5 Interactive Artifacts** (`/artifacts`):
  1. **Las Vegas Fleet Dispatch Simulator** — deterministic Mulberry32 fleet sim on a Las Vegas corridor grid with Nearest vs. Balanced dispatch and live telemetry.
  2. **Tesla VIN Decoder & HW4 Ranker** — ISO 3779 check-digit validation, model/year/plant decoding, heuristic hardware badge, and weighted sample inventory ranker.
  3. **Pre-Shift Inspection → Shift Report** — interactive vehicle readiness checklist with live readiness status, plain-text export, and print stylesheet.
  4. **TradePilot Journal Widget** — interactive trade logger with SVG equity curve and live metrics.
  5. **Resume PDF Viewer** — inline PDF viewer + direct download (`/abrham-habtu-resume.pdf`).
- **Customize Workbench** (`/customize`): Drag-and-drop + keyboard-accessible **"Sticker Abrham's laptop"** playground that builds a live **"How Abrham fits your team"** role-fit summary and pre-filled email.
- **Production SEO & Static Prerendering**: Every route prerendered to HTML at build time (`scripts/prerender.mjs`) with per-route `<title>`, meta description, canonical URL, OpenGraph, JSON-LD, `sitemap.xml`, `robots.txt`, and `llms.txt`.

## Local Development

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

## Deploy

Deploy `dist/` to **Vercel** (`vercel.json`), **Netlify** (`netlify.toml`), or **Cloudflare Pages** (`public/_redirects`, `public/_headers`). Set `SITE_URL` at build time if deploying to a different canonical origin (defaults to `https://abrhamhabtu.com`).
