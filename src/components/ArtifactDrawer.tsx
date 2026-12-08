import { ArrowUpRight, Boxes, Code2, Play, X } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { getArtifact } from "../data/artifacts";
import { getArtifactEntry } from "../features/registry";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { cx } from "../lib/cx";

interface ArtifactDrawerProps {
  slug: string;
  onClose: () => void;
  /** True on narrow screens (< 1080px) where the drawer covers the chat as a modal sheet. */
  overlay?: boolean;
}

/** Claude-style split-screen live artifact panel docked beside an active chat thread. */
export function ArtifactDrawer({ slug, onClose, overlay = false }: ArtifactDrawerProps) {
  const artifact = getArtifact(slug);
  const entry = getArtifactEntry(slug);
  const [tab, setTab] = useState<"live" | "code">("live");
  const [sourceCode, setSourceCode] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Trap focus + handle Escape + restore focus when acting as a full-screen mobile overlay.
  useFocusTrap(drawerRef, overlay, { onEscape: onClose, initialFocus: closeBtnRef });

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

  if (!artifact || !entry) return null;
  const Component = entry.component;

  return (
    <aside
      ref={drawerRef}
      className="split-drawer"
      aria-label={`Live artifact: ${artifact.title}`}
      {...(overlay ? { role: "dialog", "aria-modal": true } : {})}
      onKeyDown={(e) => {
        if (!overlay && e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <header className="split-drawer__head">
        <div className="split-drawer__title-wrap">
          <span className="split-drawer__kicker">
            <Boxes size={13} aria-hidden="true" /> {artifact.kindLabel}
          </span>
          <h2 className="split-drawer__title">{artifact.title}</h2>
        </div>
        <div className="split-drawer__actions">
          {entry.source && (
            <div className="tabs tabs--compact" role="tablist" aria-label="Artifact panel mode">
              <button type="button" role="tab" aria-selected={tab === "live"} className={cx("tab", tab === "live" && "is-on")} onClick={() => setTab("live")}>
                <Play size={12} aria-hidden="true" /> Live
              </button>
              <button type="button" role="tab" aria-selected={tab === "code"} className={cx("tab", tab === "code" && "is-on")} onClick={() => setTab("code")}>
                <Code2 size={12} aria-hidden="true" /> Code
              </button>
            </div>
          )}
          <Link to={`/artifacts/${artifact.slug}`} className="iconbtn" title="Open full page" aria-label="Open artifact full page">
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className="iconbtn"
            onClick={onClose}
            title="Close artifact panel"
            aria-label="Close artifact panel"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="split-drawer__body">
        {tab === "live" ? (
          <Suspense fallback={<div className="thinking">Loading artifact…</div>}>
            <Component />
          </Suspense>
        ) : (
          <pre className="split-drawer__code" tabIndex={0}>
            <code>{sourceCode ?? "Loading source…"}</code>
          </pre>
        )}
      </div>
    </aside>
  );
}
