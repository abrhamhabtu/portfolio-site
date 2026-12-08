import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStoredState } from "../../hooks/useStoredState";
import { cx } from "../../lib/cx";
import {
  computeMetrics,
  equityPath,
  isTradeList,
  SAMPLE_TRADES,
  sortTrades,
  tradePnl,
  type Side,
  type Trade,
} from "./metrics";

const MONEY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });

export default function TradeJournal() {
  const [trades, setTrades] = useStoredState<Trade[]>("tradepilot-trades", SAMPLE_TRADES, isTradeList);
  const [symbol, setSymbol] = useState("TSLA");
  const [side, setSide] = useState<Side>("long");
  const [date, setDate] = useState("2026-12-08");
  const [entry, setEntry] = useState("260.00");
  const [exit, setExit] = useState("268.50");
  const [qty, setQty] = useState("5");
  const [fees, setFees] = useState("1");

  const metrics = useMemo(() => computeMetrics(trades), [trades]);
  const sorted = useMemo(() => sortTrades(trades).reverse(), [trades]);
  const curve = useMemo(() => equityPath(metrics.equity, 560, 170, 14), [metrics.equity]);

  const addTrade = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = symbol.trim().toUpperCase();
    const en = Number(entry);
    const ex = Number(exit);
    const q = Number(qty);
    const f = Number(fees) || 0;
    if (!sym || !Number.isFinite(en) || !Number.isFinite(ex) || !Number.isFinite(q) || q <= 0) return;
    const next: Trade = {
      id: "t-" + Date.now().toString(36),
      date: date || "2026-12-08",
      symbol: sym.slice(0, 10),
      side,
      entry: en,
      exit: ex,
      qty: q,
      fees: Math.max(0, f),
    };
    setTrades((prev) => [...prev, next]);
  };

  return (
    <div className="tp">
      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">Total P&amp;L</span>
          <strong className={cx("kpi__val", metrics.totalPnl >= 0 ? "is-pos" : "is-neg")}>{MONEY.format(metrics.totalPnl)}</strong>
        </div>
        <div className="kpi">
          <span className="kpi__label">Win rate</span>
          <strong className="kpi__val">{(metrics.winRate * 100).toFixed(1)}%</strong>
        </div>
        <div className="kpi">
          <span className="kpi__label">Expectancy</span>
          <strong className={cx("kpi__val", metrics.expectancy >= 0 ? "is-pos" : "is-neg")}>{MONEY.format(metrics.expectancy)}</strong>
        </div>
        <div className="kpi">
          <span className="kpi__label">Profit factor</span>
          <strong className="kpi__val">{metrics.profitFactor === null ? "∞" : metrics.profitFactor.toFixed(2)}</strong>
        </div>
        <div className="kpi">
          <span className="kpi__label">Max drawdown</span>
          <strong className="kpi__val">${metrics.maxDrawdown.toFixed(2)}</strong>
        </div>
        <div className="kpi">
          <span className="kpi__label">Trades (W/L)</span>
          <strong className="kpi__val">{metrics.trades} ({metrics.wins}/{metrics.losses})</strong>
        </div>
      </div>

      <section className="tp__card" aria-label="Equity curve">
        <div className="tp__head">
          <h2 className="section-title">Cumulative equity curve</h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTrades(SAMPLE_TRADES)}>
            <RotateCcw size={13} aria-hidden="true" /> Reset sample trades
          </button>
        </div>
        <svg viewBox="0 0 560 170" className="tp__chart" role="img" aria-label={`Equity curve ending at ${MONEY.format(metrics.totalPnl)}`}>
          <line x1={14} y1={curve.zeroY} x2={546} y2={curve.zeroY} className="tp__zero" />
          {curve.area && <path d={curve.area} className="tp__area" />}
          {curve.line && <path d={curve.line} className="tp__line" />}
        </svg>
      </section>

      <section className="tp__card" aria-labelledby="tp-log-title">
        <h2 id="tp-log-title" className="section-title">Log a trade</h2>
        <form className="tp__form" onSubmit={addTrade}>
          <label className="field"><span className="field__label">Symbol</span><input value={symbol} maxLength={10} onChange={(e) => setSymbol(e.target.value)} required /></label>
          <label className="field">
            <span className="field__label">Side</span>
            <select value={side} onChange={(e) => setSide(e.target.value as Side)}>
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </label>
          <label className="field"><span className="field__label">Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <label className="field"><span className="field__label">Entry</span><input type="number" step="0.01" value={entry} onChange={(e) => setEntry(e.target.value)} required /></label>
          <label className="field"><span className="field__label">Exit</span><input type="number" step="0.01" value={exit} onChange={(e) => setExit(e.target.value)} required /></label>
          <label className="field"><span className="field__label">Qty</span><input type="number" step="1" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required /></label>
          <label className="field"><span className="field__label">Fees</span><input type="number" step="0.01" min="0" value={fees} onChange={(e) => setFees(e.target.value)} /></label>
          <button type="submit" className="btn btn--primary tp__submit">
            <Plus size={15} aria-hidden="true" /> Add trade
          </button>
        </form>
      </section>

      <section className="tp__card" aria-labelledby="tp-history-title">
        <h2 id="tp-history-title" className="section-title">Trade log ({trades.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Symbol</th>
                <th>Side</th>
                <th>Entry</th>
                <th>Exit</th>
                <th>Qty</th>
                <th>P&amp;L</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => {
                const pnl = tradePnl(t);
                return (
                  <tr key={t.id}>
                    <td>{t.date}</td>
                    <td><strong>{t.symbol}</strong></td>
                    <td className="cap">{t.side}</td>
                    <td>${t.entry.toFixed(2)}</td>
                    <td>${t.exit.toFixed(2)}</td>
                    <td>{t.qty}</td>
                    <td className={pnl >= 0 ? "is-pos" : "is-neg"}><strong>{MONEY.format(pnl)}</strong></td>
                    <td>
                      <button
                        type="button"
                        className="iconbtn"
                        aria-label={`Delete ${t.symbol} trade from ${t.date}`}
                        onClick={() => setTrades((prev) => prev.filter((x) => x.id !== t.id))}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
