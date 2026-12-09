import { ArrowUpRight, Bot, Car, FolderOpen, Mail, User } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useChats } from "../chat/store";
import { AgenticMark } from "../components/AgenticMark";
import { Composer, type ComposerHandle } from "../components/Composer";
import { Portrait } from "../components/Portrait";
import { useUi } from "../components/UiProvider";
import { PROFILE } from "../data/profile";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { useModKey } from "../hooks/useModKey";
import { cx } from "../lib/cx";
import { greetingFor } from "../lib/time";

export default function Home() {
  const { createThread, context } = useChats();
  const { setContactOpen } = useUi();
  const navigate = useNavigate();
  const location = useLocation();
  const composer = useRef<ComposerHandle>(null);
  const reduced = useReducedMotion();
  const [greeting, setGreeting] = useState<string | null>(null);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [headlinePaused, setHeadlinePaused] = useState(false);
  const [stageActive, setStageActive] = useState(false);
  const [typing, setTyping] = useState(false);
  const [shiftX, setShiftX] = useState(0);
  const mod = useModKey();

  // Time-aware greeting is computed on the client after hydration (the server can't know your clock).
  useEffect(() => setGreeting(greetingFor(new Date().getHours())), []);

  const focusToken = (location.state as { focusComposer?: number } | null)?.focusComposer;
  useEffect(() => {
    if (focusToken) composer.current?.focus();
  }, [focusToken]);

  const ask = (q: string) => navigate(`/chats/${createThread(q)}`);
  const recruiterCompany = context.mode === "recruiter" ? context.company : null;

  const headlines = useMemo(
    () => [
      greeting ?? "Hello",
      recruiterCompany ? `Built for ${recruiterCompany}` : "Built for autonomy",
      "Gigafactory to code",
      "Vegas fleets, automated",
      "Ships with AI agents",
      "Dispatch meets code",
      "Ready for robotaxis",
    ],
    [greeting, recruiterCompany],
  );

  useEffect(() => {
    if (reduced || headlinePaused || !greeting) return;
    const timer = window.setTimeout(() => {
      setHeadlineIndex((i) => (i + 1) % headlines.length);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [headlineIndex, headlines.length, reduced, headlinePaused, greeting]);

  const activeHeadline = headlines[reduced ? 0 : headlineIndex % headlines.length] ?? "Hello";
  const cycleHeadline = () => setHeadlineIndex((i) => (i + 1) % headlines.length);

  return (
    <div className="page page--home">
      <section className="hero" aria-labelledby="hero-greeting">
        <div className="hero__head">
          <AgenticMark size={44} className="hero__mark" />
          <h1
            id="hero-greeting"
            className={cx("greeting", greeting && "is-timed")}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setHeadlinePaused(true);
            }}
            onPointerLeave={() => setHeadlinePaused(false)}
          >
            <button
              type="button"
              className="greeting__cycle"
              onClick={cycleHeadline}
              onFocus={() => setHeadlinePaused(true)}
              onBlur={() => setHeadlinePaused(false)}
              title="Click to cycle headline"
            >
              <span key={activeHeadline} className="greeting__text">
                {activeHeadline}
              </span>
            </button>
            <span className="sr-only">, I’m {PROFILE.name}</span>
          </h1>
        </div>
        <p className="hero__intro">
          <span>{PROFILE.name}</span>
          <span aria-hidden="true"> · </span>
          <span>{PROFILE.title}</span>
          <span aria-hidden="true"> · </span>
          <span>{PROFILE.location}</span>
        </p>

        <div
          className="hero__stage"
          onMouseEnter={() => setStageActive(true)}
          onMouseLeave={() => {
            setStageActive(false);
            setShiftX(0);
          }}
          onFocus={() => setStageActive(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setStageActive(false);
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const rel = (e.clientX - rect.left) / rect.width - 0.5;
            setShiftX(rel * 8);
          }}
        >
          <Portrait
            cutoutSrc="/abrham-cutout.png"
            popped={stageActive}
            typing={typing}
            company={recruiterCompany}
            shiftX={shiftX}
            className="hero__portrait"
          />
          <Composer ref={composer} onSend={ask} onTypingChange={setTyping} />
        </div>

        <ul className="pills" aria-label="Quick starts">
          <li><button type="button" className="pill" onClick={() => ask("Why is Abrham a strong fit for autonomous vehicles?")}>
            <Car size={15} aria-hidden="true" /> Why autonomous fleets
          </button></li>
          <li><Link to="/artifacts/agent-office-floor" className="pill">
            <Bot size={15} aria-hidden="true" /> Agent Office
          </Link></li>
          <li><Link to="/projects" className="pill">
            <FolderOpen size={15} aria-hidden="true" /> The work
          </Link></li>
          <li><Link to="/about" className="pill">
            <User size={15} aria-hidden="true" /> About Abrham
          </Link></li>
          <li><button type="button" className="pill" onClick={() => setContactOpen(true)}>
            <Mail size={15} aria-hidden="true" /> Hire me
          </button></li>
        </ul>

        <p className="hero__foot">
          Answers come straight from Abrham’s resume &amp; public GitHub — no AI API, nothing invented. Press{" "}
          <kbd>{mod}</kbd>
          <kbd>K</kbd> to jump anywhere, click the morphing bot mark above, or{" "}
          <Link to="/artifacts/vegas-fleet-dispatch" className="inlinelink">
            run the Vegas A/B dispatch sim <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
