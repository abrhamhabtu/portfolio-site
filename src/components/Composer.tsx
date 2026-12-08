import { ArrowUp, AudioLines, Briefcase, Check, ChevronDown, ChevronLeft, ChevronRight, Code2, FolderOpen, Globe, Layers, Mic, Plus, Wrench, X } from "lucide-react";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { COMPANIES, COMPANY_IDS, EFFORT_LABELS, MODEL_LABELS } from "../chat/engine";
import { useChats } from "../chat/store";
import type { CompanyId, EffortId, ModelId } from "../chat/types";
import { PROJECTS } from "../data/projects";
import { cx } from "../lib/cx";
import { useUi } from "./UiProvider";

export interface ComposerHandle {
  focus: () => void;
  setText: (text: string) => void;
}

interface ComposerProps {
  onSend: (text: string) => void;
  compact?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  onTypingChange?: (typing: boolean) => void;
}

type PlusPane = "root" | "projects" | "skills" | "stack" | "recruiter";

const SKILL_PROMPTS = [
  { label: "Engineering skills", prompt: "How much can you really code?" },
  { label: "Fleet & operations", prompt: "Tell me about Abrham’s fleet operations experience." },
  { label: "Certifications", prompt: "What certifications does Abrham hold?" },
  { label: "Education", prompt: "What are you studying now?" },
];

const STACK_PROMPTS = [
  { label: "This site’s stack", prompt: "What’s the stack behind this site?" },
  { label: "How the VIN check digit works", prompt: "How does the VIN check digit work?" },
  { label: "Interactive artifacts", prompt: "Show me something that proves it." },
];

function usePopover(open: boolean, close: () => void, root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close, root]);
}

function PaneButton({ icon, label, onClick, trailing, checked }: { icon?: ReactNode; label: string; onClick: () => void; trailing?: ReactNode; checked?: boolean }) {
  return (
    <button type="button" role={checked === undefined ? "menuitem" : "menuitemradio"} aria-checked={checked} className="pop__row" onClick={onClick}>
      {icon && <span className="pop__icon">{icon}</span>}
      <span className="pop__label">{label}</span>
      {trailing}
    </button>
  );
}

/** Keyboard support shared by popover menus: arrows move between items, Escape closes. */
function menuKeys(e: React.KeyboardEvent<HTMLElement>, close: () => void) {
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]'));
  const i = items.indexOf(document.activeElement as HTMLElement);
  if (e.key === "ArrowDown") {
    e.preventDefault();
    items[(i + 1) % items.length]?.focus();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    items[(i - 1 + items.length) % items.length]?.focus();
  } else if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    close();
  }
}

export const Composer = forwardRef<ComposerHandle, ComposerProps>(function Composer({ onSend, compact = false, placeholder, autoFocus, onTypingChange }, ref) {
  const { context, setContext } = useChats();
  const { setVoiceOpen, musicPlaying, toggleMusic, stopMusic } = useUi();
  const [text, setText] = useState("");
  const [plusOpen, setPlusOpen] = useState(false);
  const [pane, setPane] = useState<PlusPane>("root");
  const [modelOpen, setModelOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const plusWrap = useRef<HTMLDivElement>(null);
  const plusBtn = useRef<HTMLButtonElement>(null);
  const modelWrap = useRef<HTMLDivElement>(null);
  const modelBtn = useRef<HTMLButtonElement>(null);
  const plusId = useId();
  const modelId = useId();

  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    setText: (t: string) => {
      setText(t);
      requestAnimationFrame(() => input.current?.focus());
    },
  }));

  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    onTypingChange?.(text.trim().length > 0);
  }, [text, onTypingChange]);

  // Auto-grow the textarea.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 220) + "px";
  }, [text]);

  const closePlus = () => {
    setPlusOpen(false);
    setPane("root");
  };
  usePopover(plusOpen, closePlus, plusWrap);
  usePopover(modelOpen, () => setModelOpen(false), modelWrap);

  // Move focus into an opened popover pane.
  useEffect(() => {
    if (plusOpen) requestAnimationFrame(() => plusWrap.current?.querySelector<HTMLElement>(".pop [role^='menuitem'], .pop .pop__back")?.focus());
  }, [plusOpen, pane]);
  useEffect(() => {
    if (modelOpen) requestAnimationFrame(() => modelWrap.current?.querySelector<HTMLElement>('.pop [aria-checked="true"]')?.focus());
  }, [modelOpen]);

  const insert = (prompt: string) => {
    setText(prompt);
    closePlus();
    requestAnimationFrame(() => input.current?.focus());
  };

  const pickCompany = (id: CompanyId) => {
    setContext({ mode: "recruiter", company: id });
    closePlus();
    requestAnimationFrame(() => input.current?.focus());
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = text.trim();
    if (!q) return;
    onSend(q);
    setText("");
  };

  const recruiter = context.mode === "recruiter";
  const company = context.company ? COMPANIES[context.company] : null;

  return (
    <form className={cx("composer", compact && "composer--compact")} onSubmit={submit} aria-label="Ask about Abrham">
      {!compact && (
        <div className={cx("crooner-stage", musicPlaying && "is-up")} aria-hidden={!musicPlaying}>
          <div className="crooner-clip">
            <button
              type="button"
              className="crooner-peek"
              tabIndex={musicPlaying ? 0 : -1}
              onClick={stopMusic}
              aria-label="Stop background music"
              title="Click to stop Voice mode"
            >
              <span className="crooner-peek__notes" aria-hidden="true">
                <span className="crooner-peek__note crooner-peek__note--1">♪</span>
                <span className="crooner-peek__note crooner-peek__note--2">♫</span>
              </span>
              <img
                className="crooner-peek__img"
                src="/crooner-peek.png"
                alt=""
                width={82}
                height={118}
                draggable={false}
              />
            </button>
          </div>
        </div>
      )}
      <div className="composer__card">
        {recruiter && company && (
          <div className="composer__chips">
            <span className="chip chip--clay">
              <Briefcase size={13} aria-hidden="true" /> Tailoring for {company.name}
              <button type="button" className="chip__x" aria-label={`Stop tailoring for ${company.name}`} onClick={() => setContext({ company: null })}>
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          </div>
        )}
        <label className="sr-only" htmlFor={plusId + "-input"}>
          Ask about Abrham
        </label>
        <textarea
          id={plusId + "-input"}
          ref={input}
          className="composer__input"
          rows={1}
          maxLength={800}
          placeholder={placeholder ?? (compact ? "Reply to the portfolio guide…" : recruiter ? "Ask how Abrham fits your team…" : "Ask about my work, fleets, or an open role…")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            submit();
          }}
        />
        <div className="composer__bar">
          <div className="composer__left">
            <div className="popwrap" ref={plusWrap}>
              <button
                ref={plusBtn}
                type="button"
                className="ctool"
                aria-label="Add context"
                aria-haspopup="menu"
                aria-expanded={plusOpen}
                aria-controls={plusOpen ? plusId : undefined}
                onClick={() => (plusOpen ? closePlus() : setPlusOpen(true))}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
              {plusOpen && (
                <div
                  className="pop pop--up"
                  id={plusId}
                  role="menu"
                  aria-label="Add context"
                  onKeyDown={(e) =>
                    menuKeys(e, () => {
                      closePlus();
                      plusBtn.current?.focus();
                    })
                  }
                >
                  {pane === "root" ? (
                    <>
                      <PaneButton icon={<FolderOpen size={16} />} label="Projects" onClick={() => setPane("projects")} trailing={<ChevronRight size={15} className="pop__trail" />} />
                      <PaneButton icon={<Wrench size={16} />} label="Skills" onClick={() => setPane("skills")} trailing={<ChevronRight size={15} className="pop__trail" />} />
                      <PaneButton icon={<Layers size={16} />} label="Stack" onClick={() => setPane("stack")} trailing={<ChevronRight size={15} className="pop__trail" />} />
                      <div className="pop__sep" role="separator" />
                      <PaneButton icon={<Briefcase size={16} />} label="Recruiter Mode" onClick={() => setPane("recruiter")} trailing={<ChevronRight size={15} className="pop__trail" />} />
                    </>
                  ) : (
                    <>
                      <button type="button" role="menuitem" className="pop__back" onClick={() => setPane("root")}>
                        <ChevronLeft size={15} aria-hidden="true" />
                        {pane === "projects" ? "Projects" : pane === "skills" ? "Skills" : pane === "stack" ? "Stack" : "Recruiter Mode — tailor answers for"}
                      </button>
                      {pane === "projects" &&
                        PROJECTS.map((p) => (
                          <PaneButton key={p.slug} icon={<span className={`mono mono--${p.accent} mono--xs`}>{p.mono}</span>} label={p.name} onClick={() => insert(p.askPrompt)} />
                        ))}
                      {pane === "skills" && SKILL_PROMPTS.map((s) => <PaneButton key={s.label} label={s.label} onClick={() => insert(s.prompt)} />)}
                      {pane === "stack" && STACK_PROMPTS.map((s) => <PaneButton key={s.label} icon={<Code2 size={15} />} label={s.label} onClick={() => insert(s.prompt)} />)}
                      {pane === "recruiter" &&
                        COMPANY_IDS.map((id) => (
                          <PaneButton
                            key={id}
                            checked={recruiter && context.company === id}
                            label={COMPANIES[id].name}
                            onClick={() => pickCompany(id)}
                            trailing={<span className="pop__hint">{COMPANIES[id].focus.split(" ").slice(0, 3).join(" ")}</span>}
                          />
                        ))}
                    </>
                  )}
                </div>
              )}
            </div>

            <div
              className="seg"
              role="radiogroup"
              aria-label="Answer mode"
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const next = recruiter ? "web" : "recruiter";
                  setContext({ mode: next });
                  const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
                  buttons[next === "web" ? 0 : 1]?.focus();
                }
              }}
            >
              <button type="button" role="radio" tabIndex={!recruiter ? 0 : -1} aria-checked={!recruiter} className={cx("seg__btn", !recruiter && "is-on")} onClick={() => setContext({ mode: "web" })}>
                <Globe size={14} aria-hidden="true" />
                <span className="seg__label">Web</span>
              </button>
              <button
                type="button"
                role="radio"
                tabIndex={recruiter ? 0 : -1}
                aria-checked={recruiter}
                className={cx("seg__btn", recruiter && "is-on")}
                onClick={() => {
                  setContext({ mode: "recruiter" });
                  if (!context.company) {
                    setPane("recruiter");
                    setPlusOpen(true);
                  }
                }}
              >
                <Briefcase size={14} aria-hidden="true" />
                <span className="seg__label">Recruiter</span>
              </button>
            </div>
          </div>

          <div className="composer__right">
            <div className="popwrap" ref={modelWrap}>
              <button
                ref={modelBtn}
                type="button"
                className="model-btn"
                aria-haspopup="menu"
                aria-expanded={modelOpen}
                aria-controls={modelOpen ? modelId : undefined}
                aria-label={`Model: ${MODEL_LABELS[context.model].label}, effort: ${EFFORT_LABELS[context.effort].label}`}
                onClick={() => setModelOpen((o) => !o)}
              >
                <span className="model-btn__model">{MODEL_LABELS[context.model].label}</span>
                <span className="model-btn__effort">{EFFORT_LABELS[context.effort].label}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {modelOpen && (
                <div
                  className="pop pop--up pop--end pop--wide"
                  id={modelId}
                  role="menu"
                  aria-label="Model and effort"
                  onKeyDown={(e) =>
                    menuKeys(e, () => {
                      setModelOpen(false);
                      modelBtn.current?.focus();
                    })
                  }
                >
                  <div className="pop__title" role="presentation">Model</div>
                  {(Object.keys(MODEL_LABELS) as ModelId[]).map((m) => (
                    <button key={m} type="button" role="menuitemradio" aria-checked={context.model === m} className="pop__row pop__row--radio" onClick={() => setContext({ model: m })}>
                      <span className="pop__stack">
                        <span className="pop__label">{MODEL_LABELS[m].label}</span>
                        <span className="pop__sub">{MODEL_LABELS[m].hint}</span>
                      </span>
                      {context.model === m && <Check size={15} className="pop__check" aria-hidden="true" />}
                    </button>
                  ))}
                  <div className="pop__sep" role="separator" />
                  <div className="pop__title" role="presentation">Effort</div>
                  {(Object.keys(EFFORT_LABELS) as EffortId[]).map((m) => (
                    <button key={m} type="button" role="menuitemradio" aria-checked={context.effort === m} className="pop__row pop__row--radio" onClick={() => setContext({ effort: m })}>
                      <span className="pop__stack">
                        <span className="pop__label">{EFFORT_LABELS[m].label}</span>
                        <span className="pop__sub">{EFFORT_LABELS[m].hint}</span>
                      </span>
                      {context.effort === m && <Check size={15} className="pop__check" aria-hidden="true" />}
                    </button>
                  ))}
                  <p className="pop__note">Playful labels — every answer comes from Abrham’s real resume.</p>
                </div>
              )}
            </div>
            <button type="button" className="ctool ctool--mic" aria-label="Voice briefing" title="Voice briefing" onClick={() => setVoiceOpen(true)}>
              <Mic size={17} aria-hidden="true" />
            </button>
            {text.trim() ? (
              <button type="submit" className="sendbtn is-ready" aria-label="Send message">
                <ArrowUp size={18} strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className={cx("voicebtn", musicPlaying && "is-playing")}
                aria-label={musicPlaying ? "Stop voice mode music" : "Open voice mode"}
                aria-pressed={musicPlaying}
                title={musicPlaying ? "Stop voice mode" : "Voice mode"}
                onClick={toggleMusic}
              >
                {musicPlaying ? (
                  <span className="voicebtn__eq" aria-hidden="true"><i /><i /><i /></span>
                ) : (
                  <AudioLines size={17} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
});
