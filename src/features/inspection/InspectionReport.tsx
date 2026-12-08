import { Check, Copy, Printer, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { copyText } from "../../components/ContactDialog";
import { useUi } from "../../components/UiProvider";
import { useStoredState } from "../../hooks/useStoredState";
import { cx } from "../../lib/cx";
import {
  ALL_ITEMS,
  CHECKLIST,
  emptyInspection,
  formatReport,
  isInspectionState,
  READINESS_LABEL,
  summarize,
  type InspectionState,
  type ItemStatus,
} from "./report";

const SAMPLE_SHIFT: InspectionState = {
  details: {
    driver: "Abrham Habtu",
    vehicle: "Unit 04 — Luxury SUV",
    date: "2026-12-08",
    shiftStart: "16:00",
    shiftEnd: "01:30",
    odometerStart: "48210",
    odometerEnd: "48362",
    routeNotes: "Strip corridor congestion near Flamingo 19:00–21:30; used Koval bypass for two airport pickups.",
    incidents: "None reported.",
    improvements: "Pre-stage backup charging cable in trunk kit and add 10-minute buffer on Friday Convention Center turnarounds.",
  },
  items: Object.fromEntries(
    ALL_ITEMS.map((item) => [item.id, item.id === "clean" ? ("attention" as ItemStatus) : ("pass" as ItemStatus)]),
  ),
  notes: {
    clean: "Quick wipe-down completed on rear console before first VIP pickup.",
  },
};

const STATUS_OPTS: Array<{ id: Exclude<ItemStatus, "unchecked">; label: string }> = [
  { id: "pass", label: "Pass" },
  { id: "attention", label: "Attn" },
  { id: "fail", label: "Fail" },
];

export default function InspectionReport() {
  const { toast } = useUi();
  const [state, setState] = useStoredState<InspectionState>("inspection-report", SAMPLE_SHIFT, isInspectionState);
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => summarize(state), [state]);
  const plainReport = useMemo(() => formatReport(state), [state]);

  const setDetail = <K extends keyof InspectionState["details"]>(key: K, value: string) => {
    setState((prev) => ({ ...prev, details: { ...prev.details, [key]: value } }));
  };

  const setItem = (id: string, status: ItemStatus) => {
    setState((prev) => ({
      ...prev,
      items: { ...prev.items, [id]: prev.items[id] === status ? "unchecked" : status },
    }));
  };

  const setNote = (id: string, note: string) => {
    setState((prev) => ({ ...prev, notes: { ...prev.notes, [id]: note } }));
  };

  return (
    <div className="inspect">
      <div className={cx("readiness", `readiness--${summary.readiness}`)} role="status" aria-live="polite">
        <div>
          <div className="readiness__title">{READINESS_LABEL[summary.readiness]}</div>
          <div className="readiness__meta">
            {summary.checked}/{summary.total} checked · Score {summary.score}/100
            {summary.milesDriven !== null ? ` · ${summary.milesDriven} mi driven` : ""}
            {summary.criticalFailures.length > 0 ? ` · ${summary.criticalFailures.length} safety-critical failure(s)` : ""}
          </div>
        </div>
        <div className="btnrow no-print">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setState(SAMPLE_SHIFT)}>
            <Sparkles size={13} aria-hidden="true" /> Sample shift
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setState(emptyInspection(new Date().toISOString().slice(0, 10)))}>
            <RotateCcw size={13} aria-hidden="true" /> Clear
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={async () => {
              const ok = await copyText(plainReport);
              setCopied(ok);
              toast(ok ? "Shift report copied" : "Couldn’t copy");
              window.setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            {copied ? "Copied" : "Copy report"}
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => window.print()}>
            <Printer size={13} aria-hidden="true" /> Print
          </button>
        </div>
      </div>

      <div className="inspect__grid">
        <div className="inspect__form">
          <section className="inspect__card">
            <h2 className="section-title">Shift &amp; vehicle details</h2>
            <div className="form-grid">
              <label className="field"><span className="field__label">Driver</span><input value={state.details.driver} onChange={(e) => setDetail("driver", e.target.value)} /></label>
              <label className="field"><span className="field__label">Vehicle</span><input value={state.details.vehicle} onChange={(e) => setDetail("vehicle", e.target.value)} /></label>
              <label className="field"><span className="field__label">Date</span><input type="date" value={state.details.date} onChange={(e) => setDetail("date", e.target.value)} /></label>
              <label className="field"><span className="field__label">Shift start</span><input value={state.details.shiftStart} placeholder="16:00" onChange={(e) => setDetail("shiftStart", e.target.value)} /></label>
              <label className="field"><span className="field__label">Shift end</span><input value={state.details.shiftEnd} placeholder="01:30" onChange={(e) => setDetail("shiftEnd", e.target.value)} /></label>
              <label className="field"><span className="field__label">Odometer start</span><input inputMode="numeric" value={state.details.odometerStart} onChange={(e) => setDetail("odometerStart", e.target.value)} /></label>
              <label className="field"><span className="field__label">Odometer end</span><input inputMode="numeric" value={state.details.odometerEnd} onChange={(e) => setDetail("odometerEnd", e.target.value)} /></label>
            </div>
          </section>

          {CHECKLIST.map((section) => (
            <section key={section.id} className="inspect__card">
              <h2 className="section-title">{section.title}</h2>
              <ul className="chk-list">
                {section.items.map((item) => {
                  const status = state.items[item.id] ?? "unchecked";
                  return (
                    <li key={item.id} className="chk-item">
                      <div className="chk-item__top">
                        <span className="chk-item__label">
                          {item.label}
                          {item.critical && <span className="chk-item__crit" title="Safety-critical">*</span>}
                        </span>
                        <div className="seg seg--xs" role="group" aria-label={item.label}>
                          {STATUS_OPTS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={status === opt.id}
                              className={cx("seg__btn", status === opt.id && `is-${opt.id}`)}
                              onClick={() => setItem(item.id, opt.id)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {(status === "attention" || status === "fail" || state.notes[item.id]) && (
                        <input
                          className="chk-item__note"
                          type="text"
                          placeholder="Document issue or follow-up…"
                          value={state.notes[item.id] ?? ""}
                          onChange={(e) => setNote(item.id, e.target.value)}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <section className="inspect__card">
            <h2 className="section-title">End-of-shift notes</h2>
            <div className="stack">
              <label className="field"><span className="field__label">Route &amp; service notes</span><textarea rows={2} value={state.details.routeNotes} onChange={(e) => setDetail("routeNotes", e.target.value)} /></label>
              <label className="field"><span className="field__label">Issues &amp; incidents</span><textarea rows={2} value={state.details.incidents} onChange={(e) => setDetail("incidents", e.target.value)} /></label>
              <label className="field"><span className="field__label">Process-improvement recommendations</span><textarea rows={2} value={state.details.improvements} onChange={(e) => setDetail("improvements", e.target.value)} /></label>
            </div>
          </section>
        </div>

        <aside className="inspect__preview" aria-label="Generated shift report">
          <div className="inspect__preview-head">
            <span>Live shift report</span>
            <span>* safety-critical</span>
          </div>
          <pre className="report-pre">{plainReport}</pre>
        </aside>
      </div>
    </div>
  );
}
