import { Check, Copy, Link2, Mail, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { copyText } from "../components/ContactDialog";
import { Starburst } from "../components/Starburst";
import { useUi } from "../components/UiProvider";
import { clampToLid, generateRoleFit, isPlacedList, snap, type PlacedSticker } from "../features/stickers/rolefit";
import { getSticker, STICKERS, type Sticker, type StickerKind } from "../features/stickers/stickers";
import { useStoredState } from "../hooks/useStoredState";
import { cx } from "../lib/cx";

const DEFAULT_PLACED: PlacedSticker[] = [
  { id: "dispatch", x: 24, y: 26, rot: -5 },
  { id: "giga", x: 74, y: 24, rot: 4 },
  { id: "agentic", x: 30, y: 74, rot: 3 },
  { id: "cdl", x: 74, y: 72, rot: -4 },
];

const PRESETS: Array<{ label: string; items: PlacedSticker[] }> = [
  {
    label: "AV Fleet Ops",
    items: [
      { id: "dispatch", x: 22, y: 26, rot: -4 },
      { id: "giga", x: 74, y: 22, rot: 5 },
      { id: "safety", x: 24, y: 74, rot: 3 },
      { id: "cdl", x: 76, y: 74, rot: -3 },
      { id: "vegas", x: 50, y: 80, rot: 2 },
    ],
  },
  {
    label: "Agentic Fleet SWE",
    items: [
      { id: "agentic", x: 22, y: 24, rot: -3 },
      { id: "typescript", x: 74, y: 24, rot: 4 },
      { id: "maplibre", x: 24, y: 74, rot: 2 },
      { id: "dispatch", x: 74, y: 74, rot: -5 },
      { id: "msai", x: 50, y: 20, rot: -2 },
    ],
  },
  {
    label: "Ops Leadership",
    items: [
      { id: "fleet", x: 24, y: 26, rot: -5 },
      { id: "team", x: 74, y: 26, rot: 4 },
      { id: "inspection", x: 26, y: 74, rot: 3 },
      { id: "reports", x: 74, y: 74, rot: -4 },
    ],
  },
];

const KINDS: Array<{ id: "all" | StickerKind; label: string }> = [
  { id: "all", label: "All" },
  { id: "fleet", label: "Fleet" },
  { id: "skill", label: "Engineering" },
  { id: "cert", label: "Certs" },
  { id: "tool", label: "Tools" },
  { id: "badge", label: "Badges" },
];

function deterministicRot(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (Math.abs(h) % 13) - 6;
}

interface DragState {
  id: string;
  origin: "tray" | "lid";
  clientX: number;
  clientY: number;
  startX: number;
  startY: number;
  overLid: boolean;
}

export default function Customize() {
  const { toast } = useUi();
  const [searchParams] = useSearchParams();
  const [placed, setPlaced] = useStoredState<PlacedSticker[]>("laptop-stickers", DEFAULT_PLACED, isPlacedList);
  const [company, setCompany] = useStoredState<string>("laptop-company", "");
  const [kind, setKind] = useState<"all" | StickerKind>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const lidRef = useRef<HTMLDivElement>(null);
  const justDraggedRef = useRef(false);
  const hydratedQueryRef = useRef(false);

  // Support shareable custom recruiter links:
  //   /customize?team=Tesla+Robotaxi&stickers=dispatch@22,26;giga@74,22
  //   or empty lid: /customize?team=Tesla&stickers=none
  //   or legacy id-only: /customize?stickers=dispatch,giga
  useEffect(() => {
    if (hydratedQueryRef.current) return;
    hydratedQueryRef.current = true;
    const teamParam = searchParams.get("team");
    const stickersParam = searchParams.get("stickers");
    if (teamParam) setCompany(teamParam.slice(0, 60));
    if (stickersParam !== null) {
      if (stickersParam.trim() === "" || stickersParam.trim().toLowerCase() === "none") {
        setPlaced([]);
        return;
      }
      const tokens = stickersParam.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
      const seen = new Set<string>();
      const parsed: PlacedSticker[] = [];
      tokens.forEach((tok) => {
        const [rawId, coords] = tok.split("@");
        const id = (rawId ?? "").trim();
        if (!id || seen.has(id) || !getSticker(id)) return;
        seen.add(id);
        let x: number | null = null;
        let y: number | null = null;
        if (coords) {
          const [cxStr, cyStr] = coords.split(":");
          const nx = Number(cxStr);
          const ny = Number(cyStr);
          if (Number.isFinite(nx) && Number.isFinite(ny)) {
            const c = clampToLid(snap(nx), snap(ny));
            x = c.x;
            y = c.y;
          }
        }
        if (x === null || y === null) {
          const idx = parsed.length;
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const c = clampToLid(18 + col * 21, 22 + (row % 3) * 26);
          x = c.x;
          y = c.y;
        }
        parsed.push({ id, x, y, rot: deterministicRot(id) });
      });
      if (parsed.length > 0) setPlaced(parsed);
    }
  }, [searchParams, setCompany, setPlaced]);

  const placedIds = useMemo(() => new Set(placed.map((p) => p.id)), [placed]);
  const fit = useMemo(() => generateRoleFit(placed, company), [placed, company]);

  const placeAt = useCallback(
    (id: string, rawX: number, rawY: number) => {
      const clamped = clampToLid(snap(rawX), snap(rawY));
      setPlaced((prev) => {
        const existing = prev.find((p) => p.id === id);
        if (existing) {
          return prev.map((p) => (p.id === id ? { ...p, x: clamped.x, y: clamped.y } : p));
        }
        return [...prev, { id, x: clamped.x, y: clamped.y, rot: deterministicRot(id) }];
      });
      setSelectedId(id);
    },
    [setPlaced],
  );

  const removeSticker = useCallback(
    (id: string) => {
      setPlaced((prev) => prev.filter((p) => p.id !== id));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [setPlaced],
  );

  const quickAdd = (sticker: Sticker) => {
    if (placedIds.has(sticker.id)) {
      setSelectedId(sticker.id);
      return;
    }
    const idx = placed.length;
    const cols = [22, 50, 78, 34, 66];
    const rows = [24, 74, 48, 22, 78];
    placeAt(sticker.id, cols[idx % cols.length]!, rows[Math.floor(idx / 3) % rows.length]!);
  };

  const pointInLid = (clientX: number, clientY: number): { inside: boolean; x: number; y: number } => {
    const rect = lidRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { inside: false, x: 50, y: 50 };
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return { inside, x, y };
  };

  const beginDrag = (id: string, origin: "tray" | "lid", e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { inside } = pointInLid(e.clientX, e.clientY);
    setDrag({ id, origin, clientX: e.clientX, clientY: e.clientY, startX: e.clientX, startY: e.clientY, overLid: inside });
  };

  const moveDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    const { inside } = pointInLid(e.clientX, e.clientY);
    setDrag((d) => (d ? { ...d, clientX: e.clientX, clientY: e.clientY, overLid: inside } : null));
  };

  const endDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    const { inside, x, y } = pointInLid(e.clientX, e.clientY);
    if (moved >= 6) {
      justDraggedRef.current = true;
      window.setTimeout(() => { justDraggedRef.current = false; }, 0);
      if (inside) {
        placeAt(drag.id, x, y);
      } else if (drag.origin === "lid") {
        removeSticker(drag.id);
        toast("Sticker removed from lid");
      }
    } else if (drag.origin === "lid") {
      setSelectedId(drag.id);
    }
    setDrag(null);
  };

  const nudgeSelected = (dx: number, dy: number) => {
    if (!selectedId) return;
    const cur = placed.find((p) => p.id === selectedId);
    if (!cur) return;
    placeAt(selectedId, cur.x + dx, cur.y + dy);
  };

  const trayStickers = kind === "all" ? STICKERS : STICKERS.filter((s) => s.kind === kind);
  const draggingSticker = drag ? getSticker(drag.id) : undefined;

  return (
    <div className="page page--wide customize">
      <header className="page-head">
        <div>
          <p className="eyebrow">Customize</p>
          <h1 className="display display--sm">Sticker Abrham’s laptop</h1>
          <p className="lede">
            Drag the capabilities your team cares about onto the back of the laptop — or click/keyboard-select any sticker. Every sticker maps to real evidence on Abrham’s resume and generates a shareable recruiter link.
          </p>
        </div>
        <div className="btnrow">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className="btn btn--ghost btn--sm" onClick={() => { setPlaced(p.items); setSelectedId(null); }}>
              <Sparkles size={13} aria-hidden="true" /> {p.label}
            </button>
          ))}
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setPlaced([]); setSelectedId(null); }}>
            <RotateCcw size={13} aria-hidden="true" /> Clear lid
          </button>
        </div>
      </header>

      <div className="customize__grid">
        <div className="customize__workbench">
          <div
            ref={lidRef}
            className={cx("laptop", drag?.overLid && "is-drop-target")}
            role="region"
            aria-label="Laptop lid canvas — drop or move stickers here"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="laptop__glint" aria-hidden="true" />
            <div className="laptop__logo" aria-hidden="true">
              <Starburst size={34} />
              <span>AH · LV</span>
            </div>

            {placed.length === 0 && (
              <p className="laptop__hint">Drop stickers here or tap any capability below to build a role-fit card.</p>
            )}

            {placed.map((p) => {
              const s = getSticker(p.id);
              if (!s) return null;
              const isSelected = selectedId === p.id;
              const isBeingDragged = drag?.id === p.id && drag.origin === "lid";
              return (
                <button
                  key={p.id}
                  type="button"
                  className={cx(
                    "sticker",
                    "sticker--placed",
                    `sticker--${s.shape}`,
                    `sticker--${s.tone}`,
                    isSelected && "is-selected",
                    isBeingDragged && "is-ghost",
                  )}
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    transform: `translate(-50%, -50%) rotate(${p.rot}deg)`,
                  }}
                  aria-label={`${s.label} sticker at ${p.x}% horizontal, ${p.y}% vertical. Use arrow keys to move, Delete to remove.`}
                  aria-pressed={isSelected}
                  onPointerDown={(e) => beginDrag(p.id, "lid", e)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={() => setDrag(null)}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 8 : 4;
                    if (e.key === "ArrowLeft") { e.preventDefault(); nudgeSelected(-step, 0); }
                    else if (e.key === "ArrowRight") { e.preventDefault(); nudgeSelected(step, 0); }
                    else if (e.key === "ArrowUp") { e.preventDefault(); nudgeSelected(0, -step); }
                    else if (e.key === "ArrowDown") { e.preventDefault(); nudgeSelected(0, step); }
                    else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); removeSticker(p.id); }
                  }}
                  onFocus={() => setSelectedId(p.id)}
                >
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="laptop__bar">
            <span className="count">{placed.length} of {STICKERS.length} stickers on lid</span>
            {selectedId && (
              <div className="laptop__selected">
                <span>Selected: <strong>{getSticker(selectedId)?.label}</strong> (arrow keys to move)</span>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeSticker(selectedId)}>
                  <Trash2 size={13} aria-hidden="true" /> Remove
                </button>
              </div>
            )}
          </div>

          <section className="tray" aria-labelledby="tray-heading">
            <div className="tray__head">
              <h2 id="tray-heading" className="section-title">Abrham’s stack &amp; credentials</h2>
              <div className="tabs tabs--compact" role="tablist" aria-label="Filter stickers">
                {KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    role="tab"
                    aria-selected={kind === k.id}
                    className={cx("tab", kind === k.id && "is-on")}
                    onClick={() => setKind(k.id)}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tray__grid">
              {trayStickers.map((s) => {
                const onLid = placedIds.has(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={cx("sticker", `sticker--${s.shape}`, `sticker--${s.tone}`, onLid && "is-placed")}
                    title={s.evidence}
                    aria-pressed={onLid}
                    onPointerDown={(e) => beginDrag(s.id, "tray", e)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={() => setDrag(null)}
                    onClick={() => {
                      if (justDraggedRef.current) return;
                      if (onLid) removeSticker(s.id);
                      else quickAdd(s);
                    }}
                  >
                    <span>{s.label}</span>
                    {onLid && <Check size={12} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="rolefit" aria-labelledby="rolefit-title">
          <div className="rolefit__head">
            <p className="eyebrow">Live role-fit summary</p>
            <h2 id="rolefit-title" className="rolefit__headline">{fit.headline}</h2>
          </div>

          <label className="field">
            <span className="field__label">Your company or team (optional)</span>
            <input
              type="text"
              placeholder="e.g. Tesla Robotaxi, Waymo, Zoox…"
              value={company}
              maxLength={60}
              onChange={(e) => setCompany(e.target.value)}
            />
          </label>

          {!fit.empty && (
            <>
              <div className="rolefit__section">
                <h3>Closest role tracks</h3>
                <ul className="meter-list">
                  {fit.ranked.map((r) => (
                    <li key={r.role.id}>
                      <div className="meter-list__row">
                        <span>{r.role.title}</span>
                        <span>{r.percent}%</span>
                      </div>
                      <div className="meter" aria-hidden="true">
                        <span style={{ width: `${r.percent}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rolefit__section">
                <h3>Trait mix</h3>
                <div className="tag-list">
                  {fit.traitMix.map((t) => (
                    <span key={t.trait} className="tag">
                      {t.label} · {t.percent}%
                    </span>
                  ))}
                </div>
              </div>

              <div className="rolefit__section">
                <h3>Resume evidence behind your picks</h3>
                <ul className="rolefit__evidence">
                  {fit.evidence.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <div className="rolefit__actions">
            <a className="btn btn--primary" href={fit.mailtoHref}>
              <Mail size={15} aria-hidden="true" /> Email Abrham
            </a>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={async () => {
                const params = new URLSearchParams();
                if (company.trim()) params.set("team", company.trim());
                params.set(
                  "stickers",
                  placed.length > 0
                    ? placed.map((p) => `${p.id}@${Math.round(p.x)}:${Math.round(p.y)}`).join(";")
                    : "none",
                );
                const url = `${window.location.origin}/customize?${params.toString()}`;
                const ok = await copyText(url);
                setCopiedLink(ok);
                toast(ok ? "Shareable recruiter link copied" : "Couldn’t copy link");
                window.setTimeout(() => setCopiedLink(false), 1800);
              }}
            >
              {copiedLink ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
              {copiedLink ? "Link copied" : "Copy recruiter link"}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={async () => {
                const ok = await copyText(`${fit.emailSubject}\n\n${fit.emailBody}`);
                setCopied(ok);
                toast(ok ? "Role-fit note copied" : "Couldn’t copy");
                window.setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? "Copied" : "Copy note"}
            </button>
          </div>
        </aside>
      </div>

      {drag && draggingSticker && (
        <div
          className={cx("sticker", "sticker--drag-proxy", `sticker--${draggingSticker.shape}`, `sticker--${draggingSticker.tone}`)}
          style={{ left: drag.clientX, top: drag.clientY }}
          aria-hidden="true"
        >
          <span>{draggingSticker.label}</span>
        </div>
      )}
    </div>
  );
}
