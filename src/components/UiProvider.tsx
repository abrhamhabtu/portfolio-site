import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { readRaw, writeRaw } from "../lib/storage";

export type Theme = "light" | "dark";

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

interface UiState {
  theme: Theme | null;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  contactOpen: boolean;
  setContactOpen: (open: boolean) => void;
  toasts: Toast[];
  toast: (message: string, action?: Toast["action"]) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<UiState | null>(null);

function systemTheme(): Theme {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // The pre-hydration script (public/theme-init.js) already applied stored
  // preferences to <html>; read them back once we are on the client.
  useEffect(() => {
    const root = document.documentElement;
    const stored = root.dataset.theme;
    setTheme(stored === "dark" || stored === "light" ? stored : systemTheme());
    setSidebarCollapsed(root.dataset.sidebar === "collapsed");
    if (!stored) {
      const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
      const onChange = () => {
        if (!root.dataset.theme) setTheme(mql.matches ? "dark" : "light");
      };
      mql?.addEventListener("change", onChange);
      return () => mql?.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = (current ?? systemTheme()) === "dark" ? "light" : "dark";
      const root = document.documentElement;
      root.classList.add("theme-switching");
      root.dataset.theme = next;
      writeRaw("theme", next);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
      });
      return next;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((c) => {
      const next = !c;
      if (next) document.documentElement.dataset.sidebar = "collapsed";
      else delete document.documentElement.dataset.sidebar;
      writeRaw("sidebar", next ? "collapsed" : "expanded");
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (message: string, action?: Toast["action"]) => {
      const id = ++toastId.current;
      setToasts((ts) => [...ts.slice(-2), { id, message, ...(action ? { action } : {}) }]);
      window.setTimeout(() => dismissToast(id), action ? 7000 : 3200);
    },
    [dismissToast],
  );

  const value = useMemo<UiState>(
    () => ({
      theme,
      toggleTheme,
      sidebarCollapsed,
      toggleSidebar,
      drawerOpen,
      setDrawerOpen,
      paletteOpen,
      setPaletteOpen,
      voiceOpen,
      setVoiceOpen,
      contactOpen,
      setContactOpen,
      toasts,
      toast,
      dismissToast,
    }),
    [theme, toggleTheme, sidebarCollapsed, toggleSidebar, drawerOpen, paletteOpen, voiceOpen, contactOpen, toasts, toast, dismissToast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi(): UiState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUi must be used inside <UiProvider>");
  return v;
}

/** Exposed for tests / non-React code. */
export function storedTheme(): Theme | null {
  const t = readRaw("theme");
  return t === "dark" || t === "light" ? t : null;
}
