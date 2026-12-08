import { ArrowRight, AudioLines, Download, FileText, FolderOpen, Info, LayoutGrid, Mail, MessageSquare, Moon, PanelLeft, Plus, Search, Sticker } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { sortByRecent, useChats } from "../chat/store";
import { ARTIFACTS } from "../data/artifacts";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { cx } from "../lib/cx";
import { fuzzyScore } from "../lib/fuzzy";
import { useUi } from "./UiProvider";

interface Command {
  id: string;
  group: "Pages" | "Projects" | "Artifacts" | "Chats" | "Actions";
  label: string;
  hint?: string;
  keywords?: string;
  icon: ReactNode;
  run: () => void;
}

const GROUP_ORDER: Command["group"][] = ["Actions", "Pages", "Projects", "Artifacts", "Chats"];

export function CommandPalette() {
  const ui = useUi();
  const { threads } = useChats();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const open = ui.paletteOpen;
  const close = () => ui.setPaletteOpen(false);

  useFocusTrap(dialog, open, { onEscape: close, initialFocus: input });

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const go = (to: string) => () => navigate(to);
    const icon = (node: ReactNode) => node;
    return [
      { id: "new", group: "Actions", label: "New chat", hint: "⇧⌘O", icon: icon(<Plus size={16} />), run: () => navigate("/", { state: { focusComposer: Date.now() } }) },
      { id: "voice", group: "Actions", label: "Voice briefing", keywords: "audio speak listen", icon: icon(<AudioLines size={16} />), run: () => ui.setVoiceOpen(true) },
      { id: "contact", group: "Actions", label: "Contact Abrham", keywords: "email phone hire book call", icon: icon(<Mail size={16} />), run: () => ui.setContactOpen(true) },
      { id: "theme", group: "Actions", label: "Toggle light / dark theme", keywords: "dark mode appearance", icon: icon(<Moon size={16} />), run: ui.toggleTheme },
      { id: "sidebar", group: "Actions", label: "Toggle sidebar", hint: "⌘.", icon: icon(<PanelLeft size={16} />), run: ui.toggleSidebar },
      { id: "download", group: "Actions", label: "Download resume (PDF)", keywords: "cv", icon: icon(<Download size={16} />), run: () => window.open(PROFILE.resumePdf, "_blank", "noopener") },
      { id: "p-chats", group: "Pages", label: "Chats", icon: icon(<MessageSquare size={16} />), run: go("/chats") },
      { id: "p-projects", group: "Pages", label: "Projects", icon: icon(<FolderOpen size={16} />), run: go("/projects") },
      { id: "p-artifacts", group: "Pages", label: "Artifacts", icon: icon(<LayoutGrid size={16} />), run: go("/artifacts") },
      { id: "p-customize", group: "Pages", label: "Customize — sticker the laptop", icon: icon(<Sticker size={16} />), run: go("/customize") },
      { id: "p-about", group: "Pages", label: "About", icon: icon(<Info size={16} />), run: go("/about") },
      { id: "p-resume", group: "Pages", label: "Resume", icon: icon(<FileText size={16} />), run: go("/resume") },
      ...PROJECTS.map<Command>((p) => ({ id: "pr-" + p.slug, group: "Projects", label: p.name, hint: p.kind, keywords: p.stack.join(" "), icon: <span className={`mono mono--${p.accent} mono--sm`}>{p.mono}</span>, run: go(`/projects/${p.slug}`) })),
      ...ARTIFACTS.map<Command>((a) => ({ id: "ar-" + a.slug, group: "Artifacts", label: a.title, hint: a.kindLabel, keywords: a.category + " demo", icon: <LayoutGrid size={16} />, run: go(`/artifacts/${a.slug}`) })),
      ...sortByRecent(threads).map<Command>((t) => ({
        id: "ch-" + t.id,
        group: "Chats",
        label: t.title,
        keywords: t.messages.map((m) => (m.role === "user" ? m.text : "")).join(" "),
        icon: <MessageSquare size={16} />,
        run: go(`/chats/${t.id}`),
      })),
    ];
  }, [navigate, threads, ui]);

  const results = useMemo(() => {
    const q = query.trim();
    const scored = commands
      .map((c) => ({ c, score: Math.max(fuzzyScore(q, c.label), fuzzyScore(q, c.keywords ?? "") * 0.6, fuzzyScore(q, c.group) * 0.3) }))
      .filter((r) => r.score > 0);
    if (q) scored.sort((a, b) => b.score - a.score);
    else scored.sort((a, b) => GROUP_ORDER.indexOf(a.c.group) - GROUP_ORDER.indexOf(b.c.group));
    const limited = q ? scored.slice(0, 14) : scored.filter((r) => r.c.group !== "Chats" || scored.filter((x) => x.c.group === "Chats").indexOf(r) < 5);
    return limited.map((r) => r.c);
  }, [commands, query]);

  // A prompt fallback: ask the portfolio guide anything.
  const askFallback = query.trim().length > 2;
  const total = results.length + (askFallback ? 1 : 0);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const { createThread } = useChats();
  const runIndex = (i: number) => {
    close();
    if (i < results.length) results[i]!.run();
    else if (askFallback) navigate(`/chats/${createThread(query.trim())}`);
  };

  if (!open) return null;

  let lastGroup = "";
  return createPortal(
    <div className="dialog-layer dialog-layer--top">
      <div className="scrim" onClick={close} aria-hidden="true" />
      <div ref={dialog} className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="palette__search">
          <Search size={18} aria-hidden="true" />
          <input
            ref={input}
            className="palette__input"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={total ? `${listId}-${active}` : undefined}
            placeholder="Search pages, projects, artifacts, chats…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => (total ? (a + 1) % total : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => (total ? (a - 1 + total) % total : 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (total) runIndex(active);
              }
            }}
          />
          <kbd className="palette__esc">esc</kbd>
        </div>
        <ul ref={listRef} id={listId} role="listbox" aria-label="Results" className="palette__list">
          {results.map((c, i) => {
            const header = !query.trim() && c.group !== lastGroup ? c.group : null;
            lastGroup = c.group;
            return (
              <li key={c.id} role="presentation">
                {header && <div className="palette__group" aria-hidden="true">{header}</div>}
                <div
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === active}
                  className={cx("palette__option", i === active && "is-active")}
                  onMouseMove={() => setActive(i)}
                  onClick={() => runIndex(i)}
                >
                  <span className="palette__icon" aria-hidden="true">{c.icon}</span>
                  <span className="palette__label">{c.label}</span>
                  {query.trim() && <span className="palette__tag">{c.group}</span>}
                  {c.hint && !query.trim() && <span className="palette__hint">{c.hint}</span>}
                </div>
              </li>
            );
          })}
          {askFallback && (
            <li role="presentation">
              <div
                id={`${listId}-${results.length}`}
                data-index={results.length}
                role="option"
                aria-selected={active === results.length}
                className={cx("palette__option palette__option--ask", active === results.length && "is-active")}
                onMouseMove={() => setActive(results.length)}
                onClick={() => runIndex(results.length)}
              >
                <span className="palette__icon" aria-hidden="true"><ArrowRight size={16} /></span>
                <span className="palette__label">Ask the portfolio guide: “{query.trim()}”</span>
              </div>
            </li>
          )}
          {total === 0 && <li className="palette__empty" role="presentation">No matches. Try “dispatch”, “VIN” or “resume”.</li>}
        </ul>
        <div className="palette__foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
