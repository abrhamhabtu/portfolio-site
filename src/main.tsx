import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./styles/index.css";
import { App } from "./App";
import { preloadPath } from "./routes";
import { normalizePath } from "./seo/meta";

async function boot() {
  const pathname = normalizePath(window.location.pathname);
  await preloadPath(pathname);
  const rootEl = document.getElementById("root");
  if (!rootEl) return;

  const tree = (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );

  const prerenderedPath = rootEl.dataset.prerenderedPath;
  if (rootEl.hasChildNodes() && rootEl.dataset.prerendered === "true" && prerenderedPath === pathname) {
    hydrateRoot(rootEl, tree);
  } else {
    rootEl.innerHTML = "";
    createRoot(rootEl).render(tree);
  }
}

void boot();
