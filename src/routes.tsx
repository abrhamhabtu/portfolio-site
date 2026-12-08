import { matchRoutes } from "react-router";
import { lazyPage, type LazyPage } from "./lib/lazyPage";
import { getArtifactEntry } from "./features/registry";

export interface AppRoute {
  id: string;
  path: string;
  page: LazyPage<object>;
  /** Source module(s) for this route — the prerenderer maps them to chunks for <link rel="modulepreload">. */
  files: string[];
}

const Home = lazyPage(() => import("./pages/Home"));
const Chats = lazyPage(() => import("./pages/Chats"));
const ChatThreadPage = lazyPage(() => import("./pages/ChatThread"));
const Projects = lazyPage(() => import("./pages/Projects"));
const ProjectDetail = lazyPage(() => import("./pages/ProjectDetail"));
const Artifacts = lazyPage(() => import("./pages/Artifacts"));
const ArtifactDetail = lazyPage(() => import("./pages/ArtifactDetail"));
const Customize = lazyPage(() => import("./pages/Customize"));
const About = lazyPage(() => import("./pages/About"));
const Resume = lazyPage(() => import("./pages/Resume"));
const NotFound = lazyPage(() => import("./pages/NotFound"));

export const ROUTES: AppRoute[] = [
  { id: "home", path: "/", page: Home, files: ["src/pages/Home.tsx"] },
  { id: "chats", path: "/chats", page: Chats, files: ["src/pages/Chats.tsx"] },
  { id: "chat", path: "/chats/:id", page: ChatThreadPage, files: ["src/pages/ChatThread.tsx"] },
  { id: "projects", path: "/projects", page: Projects, files: ["src/pages/Projects.tsx"] },
  { id: "project", path: "/projects/:slug", page: ProjectDetail, files: ["src/pages/ProjectDetail.tsx"] },
  { id: "artifacts", path: "/artifacts", page: Artifacts, files: ["src/pages/Artifacts.tsx"] },
  { id: "artifact", path: "/artifacts/:slug", page: ArtifactDetail, files: ["src/pages/ArtifactDetail.tsx"] },
  { id: "customize", path: "/customize", page: Customize, files: ["src/pages/Customize.tsx"] },
  { id: "about", path: "/about", page: About, files: ["src/pages/About.tsx"] },
  { id: "resume", path: "/resume", page: Resume, files: ["src/pages/Resume.tsx"] },
  { id: "notfound", path: "*", page: NotFound, files: ["src/pages/NotFound.tsx"] },
];

export function matchAppRoute(pathname: string): { route: AppRoute; params: Record<string, string | undefined> } {
  const matches = matchRoutes(ROUTES, pathname);
  const m = matches?.[matches.length - 1];
  if (!m) return { route: ROUTES[ROUTES.length - 1]!, params: {} };
  return { route: m.route as AppRoute, params: m.params };
}

/** Loads every lazy module needed to render `pathname` synchronously. */
export async function preloadPath(pathname: string): Promise<void> {
  const { route, params } = matchAppRoute(pathname);
  const tasks: Promise<void>[] = [route.page.preload()];
  if (route.id === "artifact" && params.slug) {
    const entry = getArtifactEntry(params.slug);
    if (entry) tasks.push(entry.component.preload());
  }
  await Promise.all(tasks);
}

/** Source files whose chunks should be modulepreloaded for `pathname`. */
export function moduleFilesFor(pathname: string): string[] {
  const { route, params } = matchAppRoute(pathname);
  const files = [...route.files];
  if (route.id === "artifact" && params.slug) {
    const entry = getArtifactEntry(params.slug);
    if (entry) files.push(entry.file);
  }
  return files;
}
