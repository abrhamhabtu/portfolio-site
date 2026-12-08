import { useEffect, useState } from "react";
import type { CompanyId } from "../chat/types";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { cx } from "../lib/cx";

const DEFAULT_QUIPS = [
  "Ask me about fleets, autonomy, or code.",
  "Running on coffee & Las Vegas dispatch.",
  "Built Agent Office for Claude Code & Codex.",
  "Former Tesla Gigafactory Lead · WGU M.S. AI.",
  "Try the F1 Vegas dispatch A/B race ↓",
] as const;

const COMPANY_QUIPS: Record<CompanyId, readonly string[]> = {
  tesla: [
    "Tesla Gigafactory alum — ready for Robotaxi ops.",
    "Built a Manifest V3 HW4 VIN Analyzer for fun.",
    "FSD v13 · Track mode engaged.",
  ],
  waymo: [
    "5+ years running real fleets in Las Vegas.",
    "Pre-shift readiness, safety compliance & live GPS ops.",
    "Try the Las Vegas dispatch A/B race ↓",
  ],
  zoox: [
    "Las Vegas local — I know every Strip & Flamingo detour.",
    "CDL Class B + passenger ops + software engineering.",
    "Ask me how fleet ops meets autonomy.",
  ],
  cruise: [
    "Hands-on vehicle readiness, safety protocols & shift reports.",
    "Software engineer who has worked 10-hour fleet shifts.",
    "Ask me about fleet safety & incident response.",
  ],
  aurora: [
    "Safety-first ops + Python / TypeScript / AWS.",
    "CDL Class B + ITIL v4 + M.S. AI Software Engineering.",
    "Ask me about fleet software & dispatch.",
  ],
};

export interface PortraitProps {
  cutoutSrc?: string;
  className?: string;
  alt?: string;
  /** Controlled pop-out state (e.g. when composer is hovered or focused). */
  popped?: boolean;
  /** Subtle lean-in when the visitor is typing in the composer. */
  typing?: boolean;
  /** Recruiter Mode company for context-aware quips. */
  company?: CompanyId | null;
  /** Subtle horizontal parallax offset in px (-6..6). */
  shiftX?: number;
}

/** Transparent peeking portrait behind the hero composer — springs up with coffee & smoothly rotating quips. */
export function Portrait({
  cutoutSrc = "/abrham-cutout.png",
  className,
  alt = "",
  popped = false,
  typing = false,
  company = null,
  shiftX = 0,
}: PortraitProps) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [quipIdx, setQuipIdx] = useState(0);

  const quips = company ? COMPANY_QUIPS[company] : DEFAULT_QUIPS;
  const isUp = popped || hovered || pinned || typing;
  const showBubble = hovered || pinned || (Boolean(company) && isUp);

  useEffect(() => {
    setQuipIdx(0);
  }, [company]);

  useEffect(() => {
    if (!showBubble || reduced) return;
    const id = window.setInterval(() => {
      setQuipIdx((i) => (i + 1) % quips.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [showBubble, reduced, quips.length]);

  const activeQuip = quips[quipIdx % quips.length]!;

  return (
    <div
      className={cx("peek-stage", isUp && "is-up", typing && "is-typing", pinned && "is-pinned", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={cx("peek-bubble", showBubble && "is-visible")} aria-hidden="true">
        <span key={activeQuip} className="peek-bubble__text">
          {typing ? "Listening — hit Enter to ask…" : activeQuip}
        </span>
      </div>
      <div className="peek-clip">
        <button
          type="button"
          className="peek-actor"
          style={{ ["--peek-x" as string]: `${shiftX.toFixed(1)}px` }}
          aria-label="Say hi to Abrham"
          aria-pressed={pinned}
          onClick={() => {
            setPinned((p) => !p);
            setQuipIdx((i) => (i + 1) % quips.length);
          }}
        >
          <svg className="peek-steam" viewBox="0 0 36 36" aria-hidden="true">
            <path className="peek-steam__line peek-steam__line--1" d="M11 30 C8 22, 15 17, 11 8" />
            <path className="peek-steam__line peek-steam__line--2" d="M19 32 C22 23, 16 17, 20 6" />
            <path className="peek-steam__line peek-steam__line--3" d="M26 29 C24 22, 29 17, 26 10" />
          </svg>
          <img
            className="peek-img"
            src={cutoutSrc}
            alt={alt}
            width={640}
            height={520}
            decoding="async"
            draggable={false}
          />
        </button>
      </div>
    </div>
  );
}
