import { useState } from "react";
import { cx } from "../lib/cx";

const QUIPS = [
  "Ask me about fleets, autonomy, or code.",
  "Running on coffee & Vegas dispatch.",
  "Former Tesla Gigafactory Lead · WGU M.S. AI.",
  "Try the Las Vegas dispatch sim below ↓",
] as const;

export interface PortraitProps {
  cutoutSrc?: string;
  className?: string;
  alt?: string;
  /** Controlled pop-out state (e.g. when composer is hovered or focused). */
  popped?: boolean;
  /** Subtle horizontal parallax offset in px (-6..6). */
  shiftX?: number;
}

/** Transparent peeking portrait behind the hero composer — springs up with coffee on hover/focus/tap. */
export function Portrait({ cutoutSrc = "/abrham-cutout.png", className, alt = "", popped = false, shiftX = 0 }: PortraitProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [quipIdx, setQuipIdx] = useState(0);

  const isUp = popped || hovered || pinned;

  return (
    <div
      className={cx("peek-stage", isUp && "is-up", pinned && "is-pinned", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={cx("peek-bubble", (hovered || pinned) && "is-visible")} aria-hidden="true">
        <span>{QUIPS[quipIdx]}</span>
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
            setQuipIdx((i) => (i + 1) % QUIPS.length);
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
            width={394}
            height={435}
            decoding="async"
            draggable={false}
          />
        </button>
      </div>
    </div>
  );
}
