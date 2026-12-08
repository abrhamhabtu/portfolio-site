import { ArrowUpRight, Car, FolderOpen, Mail, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useChats } from "../chat/store";
import { Composer, type ComposerHandle } from "../components/Composer";
import { Portrait } from "../components/Portrait";
import { Starburst } from "../components/Starburst";
import { useUi } from "../components/UiProvider";
import { PROFILE } from "../data/profile";
import { useModKey } from "../hooks/useModKey";
import { cx } from "../lib/cx";
import { greetingFor } from "../lib/time";

export default function Home() {
  const { createThread } = useChats();
  const { setContactOpen } = useUi();
  const navigate = useNavigate();
  const location = useLocation();
  const composer = useRef<ComposerHandle>(null);
  const [greeting, setGreeting] = useState<string | null>(null);
  const [stageActive, setStageActive] = useState(false);
  const [shiftX, setShiftX] = useState(0);
  const mod = useModKey();

  // Time-aware greeting is computed on the client after hydration (the server can't know your clock).
  useEffect(() => setGreeting(greetingFor(new Date().getHours())), []);

  const focusToken = (location.state as { focusComposer?: number } | null)?.focusComposer;
  useEffect(() => {
    if (focusToken) composer.current?.focus();
  }, [focusToken]);

  const ask = (q: string) => navigate(`/chats/${createThread(q)}`);

  return (
    <div className="page page--home">
      <section className="hero" aria-labelledby="hero-greeting">
        <div className="hero__head">
          <Starburst size={44} className="hero__mark" />
          <h1 id="hero-greeting" className={cx("greeting", greeting && "is-timed")}>
            {greeting ?? "Hello"}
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
            setShiftX(rel * 10);
          }}
        >
          <Portrait cutoutSrc="/abrham-cutout.png" popped={stageActive} shiftX={shiftX} className="hero__portrait" />
          <Composer ref={composer} onSend={ask} />
        </div>

        <ul className="pills" aria-label="Quick starts">
          <li><button type="button" className="pill" onClick={() => ask("Why is Abrham a strong fit for autonomous vehicles?")}>
            <Car size={15} aria-hidden="true" /> Why autonomous fleets
          </button></li>
          <li><Link to="/about" className="pill">
            <User size={15} aria-hidden="true" /> About Abrham
          </Link></li>
          <li><Link to="/projects" className="pill">
            <FolderOpen size={15} aria-hidden="true" /> The work
          </Link></li>
          <li><button type="button" className="pill" onClick={() => setContactOpen(true)}>
            <Mail size={15} aria-hidden="true" /> Hire me
          </button></li>
        </ul>

        <p className="hero__foot">
          Answers come straight from Abrham’s resume — no AI API, nothing invented. Press <kbd>{mod}</kbd>
          <kbd>K</kbd> to jump anywhere, or{" "}
          <Link to="/artifacts/vegas-fleet-dispatch" className="inlinelink">
            run the Vegas dispatch sim <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
