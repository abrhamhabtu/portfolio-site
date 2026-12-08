import { ChevronRight, FolderOpen, Info, LayoutGrid, Mail, MessagesSquare, PanelLeftClose, PanelLeftOpen, Plus, Search, Sticker, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { sortByRecent, useChats } from "../chat/store";
import type { ChatThread } from "../chat/types";
import { PROFILE } from "../data/profile";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useModKey } from "../hooks/useModKey";
import { useStoredState } from "../hooks/useStoredState";
import { cx } from "../lib/cx";
import { preloadPath } from "../routes";
import { Starburst } from "./Starburst";
import { ThemeToggle } from "./ThemeToggle";
import { RenameInput, ThreadMenu } from "./ThreadActions";
import { useUi } from "./UiProvider";

const NAV: Array<{ to: string; label: string; icon: ReactNode; end?: boolean }> = [
  { to: "/chats", label: "Chats", icon: <MessagesSquare size={17} aria-hidden="true" /> },
  { to: "/projects", label: "Projects", icon: <FolderOpen size={17} aria-hidden="true" /> },
  { to: "/artifacts", label: "Artifacts", icon: <LayoutGrid size={17} aria-hidden="true" /> },
  { to: "/customize", label: "Customize", icon: <Sticker size={17} aria-hidden="true" /> },
  { to: "/about", label: "About", icon: <Info size={17} aria-hidden="true" /> },
];

function ThreadRow({ thread, onNavigate }: { thread: ChatThread; onNavigate: () => void }) {
  const [renaming, setRenaming] = useState(false);
  return (
    <li className="thread-row">
      {renaming ? (
        <RenameInput thread={thread} onDone={() => setRenaming(false)} />
      ) : (
        <NavLink to={`/chats/${thread.id}`} className={({ isActive }) => cx("thread-row__link", isActive && "is-active")} onClick={onNavigate} title={thread.title}>
          <span className="thread-row__title">{thread.title}</span>
        </NavLink>
      )}
      {!renaming && <ThreadMenu thread={thread} onRename={() => setRenaming(true)} />}
    </li>
  );
}

function Section({ id, label, open, onToggle, children, count }: { id: string; label: string; open: boolean; onToggle: () => void; children: ReactNode; count: number }) {
  return (
    <section className="side-section" aria-labelledby={`${id}-label`}>
      <h2 className="side-section__head">
        <button type="button" id={`${id}-label`} className="side-section__toggle" aria-expanded={open} aria-controls={`${id}-list`} onClick={onToggle}>
          <ChevronRight size={13} className="side-section__chev" aria-hidden="true" />
          {label}
          <span className="side-section__count">{count}</span>
        </button>
      </h2>
      <div id={`${id}-list`} hidden={!open}>
        {children}
      </div>
    </section>
  );
}

export function Sidebar() {
  const ui = useUi();
  const { threads } = useChats();
  const navigate = useNavigate();
  const location = useLocation();
  const ref = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const desktop = useMediaQuery("(min-width: 960px)", true);
  const drawer = !desktop && ui.drawerOpen;
  const [sections, setSections] = useStoredState<{ starred: boolean; recents: boolean }>("sidebar-sections", { starred: true, recents: true });

  useFocusTrap(ref, drawer, { onEscape: () => ui.setDrawerOpen(false), initialFocus: closeBtn });

  // Close the drawer on navigation and when growing to desktop.
  useEffect(() => {
    ui.setDrawerOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, desktop]);

  const sorted = sortByRecent(threads);
  const starred = sorted.filter((t) => t.starred);
  const recents = sorted.filter((t) => !t.starred).slice(0, 12);
  const close = () => ui.setDrawerOpen(false);
  const collapsed = desktop && ui.sidebarCollapsed;
  const mod = useModKey();

  return (
    <>
      {drawer && <div className="scrim scrim--drawer" onClick={close} aria-hidden="true" />}
      <aside
        ref={ref}
        id="app-sidebar"
        className={cx("sidebar", drawer && "is-open")}
        aria-label="Sidebar"
        {...(drawer ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className="sidebar__brand">
          <Link to="/" className="brand" aria-label={`${PROFILE.name} — home`}>
            <Starburst size={22} className="brand__mark" />
            <span className="brand__name">{PROFILE.name}</span>
          </Link>
          <button
            type="button"
            className="iconbtn sidebar__collapse"
            onClick={ui.toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="app-sidebar"
            aria-keyshortcuts="Control+Period Meta+Period"
            title={`${collapsed ? "Expand" : "Collapse"} sidebar (${mod}.)`}
          >
            <PanelLeftClose className="sidebar__collapse-close" size={18} aria-hidden="true" />
            <PanelLeftOpen className="sidebar__collapse-open" size={18} aria-hidden="true" />
          </button>
          <button ref={closeBtn} type="button" className="iconbtn sidebar__close" onClick={close} aria-label="Close menu">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Primary">
          <button
            type="button"
            className="navitem navitem--new"
            onClick={() => {
              close();
              navigate("/", { state: { focusComposer: Date.now() } });
            }}
            aria-keyshortcuts="Control+Shift+O Meta+Shift+O"
            title={`New chat (${mod}⇧O)`}
          >
            <span className="navitem__icon navitem__icon--new"><Plus size={16} aria-hidden="true" /></span>
            <span className="navitem__label">New chat</span>
          </button>
          <button type="button" className="navitem navitem--search" onClick={() => ui.setPaletteOpen(true)} aria-keyshortcuts="Control+K Meta+K" title={`Search (${mod}K)`}>
            <span className="navitem__icon"><Search size={17} aria-hidden="true" /></span>
            <span className="navitem__label">Search</span>
            <kbd className="navitem__kbd">{mod}K</kbd>
          </button>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => cx("navitem", isActive && "is-active")}
              onClick={close}
              onPointerEnter={() => void preloadPath(n.to)}
              onFocus={() => void preloadPath(n.to)}
              title={collapsed ? n.label : undefined}
            >
              <span className="navitem__icon">{n.icon}</span>
              <span className="navitem__label">{n.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__scroll">
          {starred.length > 0 && (
            <Section id="side-starred" label="Starred" count={starred.length} open={sections.starred} onToggle={() => setSections((s) => ({ ...s, starred: !s.starred }))}>
              <ul className="thread-list">
                {starred.map((t) => (
                  <ThreadRow key={t.id} thread={t} onNavigate={close} />
                ))}
              </ul>
            </Section>
          )}
          <Section id="side-recents" label="Recents" count={recents.length} open={sections.recents} onToggle={() => setSections((s) => ({ ...s, recents: !s.recents }))}>
            {recents.length ? (
              <ul className="thread-list">
                {recents.map((t) => (
                  <ThreadRow key={t.id} thread={t} onNavigate={close} />
                ))}
              </ul>
            ) : (
              <p className="side-empty">No recent chats yet.</p>
            )}
            <Link to="/chats" className="side-all" onClick={close}>
              All chats
            </Link>
          </Section>
        </div>

        <div className="sidebar__foot">
          <button
            type="button"
            className="contact-cta"
            aria-label="Contact Abrham"
            title={collapsed ? "Contact Abrham" : undefined}
            onClick={() => ui.setContactOpen(true)}
          >
            <Mail size={16} aria-hidden="true" />
            <span className="navitem__label">Contact Abrham</span>
          </button>
          <div className="profile-chip">
            <Link
              to="/about"
              className="profile-chip__link"
              aria-label={`${PROFILE.name} — About`}
              title={collapsed ? `${PROFILE.name} — About` : undefined}
              onClick={close}
            >
              <img className="profile-chip__avatar" src="/abrham-cutout.png" alt="" width={32} height={32} />
              <span className="profile-chip__text">
                <span className="profile-chip__name">{PROFILE.name}</span>
                <span className="profile-chip__meta">{PROFILE.track}</span>
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}
