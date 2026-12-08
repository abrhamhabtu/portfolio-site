import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./styles.css";
import { Composer } from "./composer";
import { HOME_PILLS, PROFILE, PROJECTS, RECENTS } from "./data";
import { guideReply } from "./guide";
import { Icon } from "./icons";
import { AboutPanel, ContactPanel, ProjectsPanel, ResumePanel } from "./panels";

const pageTitles = { home: "Home", projects: "Projects", resume: "Resume", about: "About", contact: "Contact", chat: "Portfolio chat" };
const menuItems = [
  ["projects", "folder"],
  ["resume", "doc"],
  ["about", "user"],
  ["contact", "phone"],
];

function currentView() {
  const hash = location.hash.slice(1);
  return Object.hasOwn(pageTitles, hash) ? hash : "home";
}

function pageHref(view) {
  return "#" + view;
}

function Sidebar({ view, open, close, closeButton, newChat, ask, star }) {
  return (
    <aside id="portfolio-sidebar" className={"sidebar" + (open ? " is-open" : "")}>
      <div className="sidebar__brand">
        <span className="brand-mark"><Icon name="car" size={20} /></span>
        <a className="wordmark" href={pageHref("home")} onClick={close}>{PROFILE.name}</a>
        <button ref={closeButton} className="iconbtn sidebar__collapse" onClick={close} aria-label="Close menu"><Icon name="x" size={18} /></button>
      </div>
      <nav className="sidebar__nav" aria-label="Portfolio">
        <button className="navitem navitem--pill" onClick={newChat}><Icon name="plus" size={17} />New chat</button>
        {menuItems.map(([id, icon]) => (
          <a key={id} href={pageHref(id)} onClick={close} aria-current={view === id ? "page" : undefined}
            className={"navitem" + (view === id ? " is-active" : "")}>
            <Icon name={icon} size={17} />{pageTitles[id]}
          </a>
        ))}
      </nav>
      <div className="sidebar__scroll">
        <div className="sidebar__section-label">Featured projects</div>
        <div className="starred">
          {PROJECTS.map((project) => (
            <button key={project.id} className="star" onClick={() => star(project)}>
              <span className={"mono mono--" + project.accent} aria-hidden="true">{project.mono}</span>
              <span className="star__name">{project.name}</span>
            </button>
          ))}
        </div>
        <div className="sidebar__section-label">Suggested questions</div>
        <div className="recents">
          {RECENTS.map(({ title, prompt }) => (
            <button key={title} className="recent" title={title} onClick={() => ask(prompt)}>{title}</button>
          ))}
        </div>
      </div>
      <a className="bookpill" href={"mailto:" + PROFILE.email}>Email Abrham <Icon name="ext" size={13} /></a>
    </aside>
  );
}

function Hero({ ask }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="canvas canvas--home">
      <div className="hero hero--studio">
        <div className="stage">
          <div className="stage__head">
            <span className="hero-mark"><Icon name="car" size={27} /></span>
            <h1 className="greeting">{greeting}</h1>
          </div>
          <p className="stage__intro">{PROFILE.name} · {PROFILE.title}</p>
          <Composer onSend={ask} />
          <div className="homepills">
            {HOME_PILLS.map(({ label, icon, view, prompt }) => {
              const content = <><Icon name={icon} size={15} />{label}</>;
              return view
                ? <a className="homepill" key={label} href={pageHref(view)}>{content}</a>
                : <button className="homepill" key={label} onClick={() => ask(prompt)}>{content}</button>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Chat({ exchanges, ask }) {
  const log = useRef(null);

  useEffect(() => {
    const container = log.current;
    container.scrollTop = container.scrollHeight;
  }, [exchanges]);

  return (
    <div className="canvas canvas--chat">
      <div className="msgs" ref={log} role="log" aria-label="Portfolio conversation">
        <div className="msgs__inner">
          {exchanges.map(({ question, reply }, index) => (
            <div className="exchange" key={index}>
              <div className="msg msg--user">
                <span className="avatar avatar--user">You</span>
                <div className="msg__body"><p>{question}</p></div>
              </div>
              <div className="msg">
                <span className="avatar avatar--ai"><Icon name="car" size={16} /></span>
                <div className="msg__body">
                  {reply.text.split("\n\n").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  <a className="inlinelink" href={pageHref(reply.view)}>View {pageTitles[reply.view].toLowerCase()}</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="dock">
        <Composer onSend={ask} compact />
        <div className="dock__hint">Guided answers from Abrham’s portfolio</div>
      </div>
    </div>
  );
}

function App() {
  const [route, setRoute] = useState(currentView);
  const [open, setOpen] = useState(false);
  const [exchanges, setExchanges] = useState([]);
  const menuButton = useRef(null);
  const closeButton = useRef(null);
  const view = route === "chat" && exchanges.length === 0 ? "home" : route;

  useEffect(() => {
    const update = () => { setRoute(currentView()); setOpen(false); };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 960px)");
    const syncDrawer = () => { if (desktop.matches) setOpen(false); };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      requestAnimationFrame(() => menuButton.current?.focus());
    };
    closeButton.current?.focus();
    desktop.addEventListener("change", syncDrawer);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", syncDrawer);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function closeMenu() {
    if (!open) return;
    setOpen(false);
    requestAnimationFrame(() => menuButton.current?.focus());
  }

  function navigate(next) {
    location.hash = next;
    setOpen(false);
  }

  function ask(question) {
    setExchanges((previous) => [...previous, { question, reply: guideReply(question) }]);
    navigate("chat");
  }

  function newChat() {
    setExchanges([]);
    navigate("home");
  }

  const star = ({ name }) => ask("Tell me about " + name + ".");

  return (
    <>
      <div className="topstrip"><span>abrhamhabtu.com</span></div>
      <div className="app">
        {open && <div className="scrim" onClick={closeMenu} />}
        <Sidebar view={view} open={open} close={closeMenu} closeButton={closeButton} newChat={newChat} ask={ask} star={star} />
        <main className="main" inert={open}>
          <div className={"topbar" + (view === "home" ? " topbar--bare" : "")}>
            <button ref={menuButton} className="iconbtn topbar__menu" onClick={() => setOpen(true)} aria-label="Open menu"
              aria-expanded={open} aria-controls="portfolio-sidebar"><Icon name="menu" size={20} /></button>
            {view !== "home" && <span className="topbar__title">{pageTitles[view]}</span>}
            {view === "chat" && <button className="ghostbtn" onClick={newChat}><Icon name="plus" size={15} />New chat</button>}
          </div>
          {view === "home" && <Hero ask={ask} />}
          {view === "chat" && <Chat exchanges={exchanges} ask={ask} />}
          {view !== "home" && view !== "chat" && (
            <div className="canvas canvas--panel" key={view}>
              {view === "projects" && <ProjectsPanel onStar={star} />}
              {view === "about" && <AboutPanel onAsk={ask} />}
              {view === "resume" && <ResumePanel />}
              {view === "contact" && <ContactPanel />}
            </div>
          )}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
