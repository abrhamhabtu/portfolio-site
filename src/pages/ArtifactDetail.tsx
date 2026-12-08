import { ArrowLeft, ArrowUpRight, Code2, Info, MessageSquare, Play } from "lucide-react";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useChats } from "../chat/store";
import { getArtifact } from "../data/artifacts";
import { getProject } from "../data/projects";
import { getArtifactEntry } from "../features/registry";
import { cx } from "../lib/cx";

type Tab = "live" | "code" | "notes";

export default function ArtifactDetail() {
  const { slug = "" } = useParams();
  const artifact = getArtifact(slug);
  const entry = getArtifactEntry(slug);
  const project = artifact?.project ? getProject(artifact.project) : undefined;
  const { createThread } = useChats();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("live");
  const [sourceCode, setSourceCode] = useState<string | null>(null);
  const tabBaseId = useId();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});

  useEffect(() => {
    setTab("live");
    setSourceCode(null);
  }, [slug]);

  useEffect(() => {
    if (tab !== "code" || !entry?.source || sourceCode !== null) return;
    let alive = true;
    void entry.source.load().then((text) => {
      if (alive) setSourceCode(text);
    });
    return () => {
      alive = false;
    };
  }, [tab, entry, sourceCode]);

  if (!artifact || !entry) {
    return (
      <div className="page page--narrow page--center">
        <div className="empty">
          <h1 className="display display--sm">Artifact not found</h1>
          <p className="lede">That artifact doesn’t exist.</p>
          <Link to="/artifacts" className="btn btn--primary">Back to artifacts</Link>
        </div>
      </div>
    );
  }

  const Component = entry.component;
  const availableTabs: Tab[] = entry.source ? ["live", "code", "notes"] : ["live", "notes"];

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const idx = availableTabs.indexOf(tab);
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % availableTabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + availableTabs.length) % availableTabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = availableTabs.length - 1;
    if (nextIdx !== -1) {
      e.preventDefault();
      const nextTab = availableTabs[nextIdx]!;
      setTab(nextTab);
      tabRefs.current[nextTab]?.focus();
    }
  };

  return (
    <div className="page page--wide">
      <div className="artifact-bar">
        <Link to="/artifacts" className="backlink">
          <ArrowLeft size={15} aria-hidden="true" /> All artifacts
        </Link>
        <div className="artifact-bar__actions">
          {project && (
            <Link to={`/projects/${project.slug}`} className="btn btn--ghost btn--sm">
              Related: {project.name} <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => navigate(`/chats/${createThread(artifact.askPrompt)}`)}
          >
            <MessageSquare size={14} aria-hidden="true" /> Ask about this
          </button>
        </div>
      </div>

      <header className="artifact-head">
        <div>
          <div className="artifact-head__meta">
            <span className="eyebrow">{artifact.category} · {artifact.kindLabel}</span>
            <span className="badge badge--demo">{artifact.demoLabel}</span>
          </div>
          <h1 className="display display--sm">{artifact.title}</h1>
          <p className="lede">{artifact.description}</p>
        </div>

        <div className="tabs" role="tablist" aria-label="Artifact view" onKeyDown={onTabKeyDown}>
          <button
            ref={(el) => { tabRefs.current.live = el; }}
            id={`${tabBaseId}-tab-live`}
            type="button"
            role="tab"
            tabIndex={tab === "live" ? 0 : -1}
            aria-selected={tab === "live"}
            aria-controls={`${tabBaseId}-panel-live`}
            className={cx("tab", tab === "live" && "is-on")}
            onClick={() => setTab("live")}
          >
            <Play size={13} aria-hidden="true" /> Interactive
          </button>
          {entry.source && (
            <button
              ref={(el) => { tabRefs.current.code = el; }}
              id={`${tabBaseId}-tab-code`}
              type="button"
              role="tab"
              tabIndex={tab === "code" ? 0 : -1}
              aria-selected={tab === "code"}
              aria-controls={`${tabBaseId}-panel-code`}
              className={cx("tab", tab === "code" && "is-on")}
              onClick={() => setTab("code")}
            >
              <Code2 size={13} aria-hidden="true" /> {entry.source.name}
            </button>
          )}
          <button
            ref={(el) => { tabRefs.current.notes = el; }}
            id={`${tabBaseId}-tab-notes`}
            type="button"
            role="tab"
            tabIndex={tab === "notes" ? 0 : -1}
            aria-selected={tab === "notes"}
            aria-controls={`${tabBaseId}-panel-notes`}
            className={cx("tab", tab === "notes" && "is-on")}
            onClick={() => setTab("notes")}
          >
            <Info size={13} aria-hidden="true" /> Context
          </button>
        </div>
      </header>

      {tab === "live" && (
        <section
          id={`${tabBaseId}-panel-live`}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-tab-live`}
          className="artifact-stage"
        >
          <Suspense fallback={<div className="thinking">Loading artifact…</div>}>
            <Component />
          </Suspense>
        </section>
      )}

      {tab === "code" && entry.source && (
        <section
          id={`${tabBaseId}-panel-code`}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-tab-code`}
          className="artifact-code"
        >
          <div className="artifact-code__head">
            <span>{entry.source.name}</span>
            <span>Pure TypeScript core · zero UI coupling</span>
          </div>
          <pre tabIndex={0}>
            <code>{sourceCode ?? "Loading source…"}</code>
          </pre>
        </section>
      )}

      {tab === "notes" && (
        <section
          id={`${tabBaseId}-panel-notes`}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-tab-notes`}
          className="artifact-notes"
        >
          <div className="notes-card">
            <h2>Grounded in real experience</h2>
            <ul>
              {artifact.groundedIn.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="notes-card">
            <h2>How this demo works</h2>
            <ul>
              {artifact.howItWorks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
