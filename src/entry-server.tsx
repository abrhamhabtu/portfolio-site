import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { App } from "./App";
import { moduleFilesFor, preloadPath } from "./routes";
import { metaForPath, renderHeadTags, type RouteMeta } from "./seo/meta";

export { allPrerenderRoutes, canonicalFor, metaForPath } from "./seo/meta";
export { PROFILE, EXPERIENCE, EDUCATION, SKILLS } from "./data/profile";
export { PROJECTS } from "./data/projects";
export { ARTIFACTS } from "./data/artifacts";
export { SITE_URL, absoluteUrl } from "./lib/site";

export interface RenderResult {
  html: string;
  head: string;
  meta: RouteMeta;
  moduleFiles: string[];
}

export async function render(pathname: string): Promise<RenderResult> {
  await preloadPath(pathname);
  const meta = metaForPath(pathname);
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={pathname}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  return {
    html,
    head: renderHeadTags(meta),
    meta,
    moduleFiles: moduleFilesFor(pathname),
  };
}
