import { Menu, Plus, Search } from "lucide-react";
import { Suspense, useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router";
import { ChatProvider } from "./chat/store";
import { CommandPalette } from "./components/CommandPalette";
import { ContactDialog } from "./components/ContactDialog";
import { Sidebar } from "./components/Sidebar";
import { ThemeToggle } from "./components/ThemeToggle";
import { Toasts } from "./components/Toasts";
import { UiProvider, useUi } from "./components/UiProvider";
import { VoiceBriefing } from "./components/VoiceBriefing";
import { PROFILE } from "./data/profile";
import { ROUTES } from "./routes";
import { canonicalFor, metaForPath } from "./seo/meta";

function useDocumentMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaForPath(pathname);
    document.title = meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", meta.description);
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute("href", canonicalFor(meta));
  }, [pathname]);
}

function useGlobalShortcuts() {
  const ui = useUi();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "k" && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        ui.setPaletteOpen(!ui.paletteOpen);
      } else if (key === "o" && e.shiftKey && !e.altKey) {
        e.preventDefault();
        navigate("/", { state: { focusComposer: Date.now() } });
      } else if (e.key === "." && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        ui.toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ui, navigate]);
}

function Shell() {
  const ui = useUi();
  const location = useLocation();
  const navigate = useNavigate();

  useDocumentMeta();
  useGlobalShortcuts();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isHome = location.pathname === "/";

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Sidebar />
      <div className="app-main">
        <header className={`topbar${isHome ? " topbar--home" : ""}`}>
          <div className="topbar__left">
            <button
              type="button"
              className="iconbtn topbar__menu"
              aria-label="Open navigation menu"
              aria-expanded={ui.drawerOpen}
              aria-controls="app-sidebar"
              onClick={() => ui.setDrawerOpen(true)}
            >
              <Menu size={19} aria-hidden="true" />
            </button>
            <span className="topbar__brand">{PROFILE.name}</span>
          </div>
          <div className="topbar__right">
            <button
              type="button"
              className="iconbtn"
              aria-label="Open command palette"
              onClick={() => ui.setPaletteOpen(true)}
            >
              <Search size={17} aria-hidden="true" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              className="iconbtn"
              aria-label="New chat"
              onClick={() => navigate("/", { state: { focusComposer: Date.now() } })}
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <main id="main-content" className="app-content" tabIndex={-1}>
          <Suspense fallback={<div className="page page--narrow"><div className="thinking">Loading…</div></div>}>
            <Routes>
              {ROUTES.map((r) => {
                const Page = r.page;
                return <Route key={r.id} path={r.path} element={<Page />} />;
              })}
            </Routes>
          </Suspense>
        </main>
      </div>

      <CommandPalette />
      <VoiceBriefing />
      <ContactDialog />
      <Toasts />
    </div>
  );
}

export function App() {
  return (
    <UiProvider>
      <ChatProvider>
        <Shell />
      </ChatProvider>
    </UiProvider>
  );
}
