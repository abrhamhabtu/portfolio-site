import { useEffect, useRef, useState } from "react";
import { topics } from "./guide";
import { Icon } from "./icons";

export function Composer({ onSend, compact = false }) {
  const [text, setText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const form = useRef(null);
  const toggle = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => {
      if (!form.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [menuOpen]);

  const submit = (event) => {
    event.preventDefault();
    const question = text.trim();
    if (!question) return;
    onSend(question);
    setText("");
    setMenuOpen(false);
  };

  return (
    <form ref={form} className={"composer" + (compact ? " composer--compact" : "")} onSubmit={submit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        setMenuOpen(false);
        toggle.current?.focus();
      }}>
      <div className="composer__inner">
        <textarea
          ref={input}
          className="composer__input"
          rows={1}
          maxLength={800}
          aria-label="Ask about Abrham"
          placeholder={compact ? "Ask a follow-up…" : "Ask about my work, fleets, or an open role…"}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form.requestSubmit();
          }}
        />
        <div className="composer__toolbar">
          <div className="pluswrap">
            <button ref={toggle} type="button" className="ctool" aria-label="Browse topics"
              aria-expanded={menuOpen} aria-controls="composer-topics" onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name="plus" size={18} />
            </button>
            <div className="pm" id="composer-topics" hidden={!menuOpen}>
              {topics.map(({ label, prompt, icon }) => (
                <button key={label} type="button" className="pm__row" onClick={() => {
                  setText(prompt);
                  setMenuOpen(false);
                  input.current?.focus();
                }}>
                  <Icon name={icon} size={17} />{label}
                </button>
              ))}
            </div>
          </div>
          <span className="composer__mode"><Icon name="car" size={15} />Portfolio guide</span>
          <button type="submit" className={"sendbtn" + (text.trim() ? " is-ready" : "")}
            disabled={!text.trim()} aria-label="Send question">
            <Icon name="send" size={18} stroke={2} />
          </button>
        </div>
      </div>
    </form>
  );
}
