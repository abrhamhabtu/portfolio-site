# Abrham Habtu portfolio

A React and Vite portfolio based on the Claude Design export in `Personal Website.zip`. The site uses the export’s CSS and portrait, with Eliott Baylot credited in About.

## Local development

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

## Build and deploy

```sh
npm run build
npm run preview
```

Deploy `dist/` to a static host. When importing the repository into a host, use `npm run build` as the build command and `dist` as the output directory. The hash-based navigation works on static hosting without rewrite rules. Set a canonical URL and an absolute social image URL in `index.html` once the domain is connected.

Portfolio content is in `src/data.js` and `src/panels.jsx`. The chat uses guided replies from `src/guide.js` and needs no API key or backend. The sidebar contact action opens an email draft.
