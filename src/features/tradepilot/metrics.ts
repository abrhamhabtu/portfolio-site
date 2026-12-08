/** TradePilot journal metrics — pure functions, no I/O. */

export type Side = "long" | "short";

export interface Trade {
  id: string;
  date: string; // YYYY-MM-DD
  symbol: string;
  side: Side;
  entry: number;
  exit: number;
  qty: number;
  fees: number;
}

export interface EquityPoint {
  index: number;
  date: string;
  equity: number;
  pnl: number;
}

export interface JournalMetrics {
  trades: number;
  wins: number;
  losses: number;
  breakeven: number;
  totalPnl: number;
  winRate: number; // 0–1
  avgWin: number;
  avgLoss: number; // negative or 0
  expectancy: number; // average $ per trade = winRate*avgWin + lossRate*avgLoss
  profitFactor: number | null; // null when there are no losses
  maxDrawdown: number; // positive $ amount
  best: number;
  worst: number;
  equity: EquityPoint[];
}

const cents = (n: number) => Math.round(n * 100) / 100;

export function tradePnl(t: Pick<Trade, "side" | "entry" | "exit" | "qty" | "fees">): number {
  const direction = t.side === "long" ? 1 : -1;
  return cents((t.exit - t.entry) * t.qty * direction - (t.fees || 0));
}

export function sortTrades(trades: Trade[]): Trade[] {
  return [...trades].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function computeMetrics(input: Trade[], startingEquity = 0): JournalMetrics {
  const trades = sortTrades(input);
  const pnls = trades.map(tradePnl);
  const winsArr = pnls.filter((p) => p > 0);
  const lossArr = pnls.filter((p) => p < 0);
  const n = trades.length;
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const winRate = n ? winsArr.length / n : 0;
  const lossRate = n ? lossArr.length / n : 0;
  const avgWin = winsArr.length ? sum(winsArr) / winsArr.length : 0;
  const avgLoss = lossArr.length ? sum(lossArr) / lossArr.length : 0;
  const grossLoss = Math.abs(sum(lossArr));

  let equity = startingEquity;
  let peak = startingEquity;
  let maxDrawdown = 0;
  const curve: EquityPoint[] = [{ index: 0, date: trades[0]?.date ?? "", equity: cents(startingEquity), pnl: 0 }];
  pnls.forEach((p, i) => {
    equity += p;
    peak = Math.max(peak, equity);
    maxDrawdown = Math.max(maxDrawdown, peak - equity);
    curve.push({ index: i + 1, date: trades[i]!.date, equity: cents(equity), pnl: p });
  });

  return {
    trades: n,
    wins: winsArr.length,
    losses: lossArr.length,
    breakeven: n - winsArr.length - lossArr.length,
    totalPnl: cents(sum(pnls)),
    winRate: Math.round(winRate * 10000) / 10000,
    avgWin: cents(avgWin),
    avgLoss: cents(avgLoss),
    expectancy: cents(winRate * avgWin + lossRate * avgLoss),
    profitFactor: grossLoss === 0 ? null : Math.round((sum(winsArr) / grossLoss) * 100) / 100,
    maxDrawdown: cents(maxDrawdown),
    best: n ? Math.max(...pnls) : 0,
    worst: n ? Math.min(...pnls) : 0,
    equity: curve,
  };
}

/** Builds an SVG path ("M x y L …") for an equity curve inside a width×height box. */
export function equityPath(points: EquityPoint[], width: number, height: number, pad = 6): { line: string; area: string; zeroY: number } {
  if (points.length === 0) return { line: "", area: "", zeroY: height / 2 };
  const values = points.map((p) => p.equity);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const xStep = points.length > 1 ? (width - pad * 2) / (points.length - 1) : 0;
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const coords = points.map((p, i) => [pad + i * xStep, y(p.equity)] as const);
  const line = coords.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`).join(" ");
  const zeroY = y(0);
  const last = coords[coords.length - 1]!;
  const area = `${line} L${last[0].toFixed(1)} ${zeroY.toFixed(1)} L${coords[0]![0].toFixed(1)} ${zeroY.toFixed(1)} Z`;
  return { line, area, zeroY };
}

export function isTrade(value: unknown): value is Trade {
  if (!value || typeof value !== "object") return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.date === "string" &&
    typeof t.symbol === "string" &&
    (t.side === "long" || t.side === "short") &&
    [t.entry, t.exit, t.qty, t.fees].every((n) => typeof n === "number" && Number.isFinite(n))
  );
}

export function isTradeList(value: unknown): value is Trade[] {
  return Array.isArray(value) && value.every(isTrade);
}

/** ILLUSTRATIVE sample trades for the demo — not real trading results. */
export const SAMPLE_TRADES: Trade[] = [
  { id: "s1", date: "2026-11-02", symbol: "TSLA", side: "long", entry: 248.1, exit: 254.6, qty: 10, fees: 1 },
  { id: "s2", date: "2026-11-04", symbol: "NVDA", side: "long", entry: 131.4, exit: 128.9, qty: 20, fees: 1 },
  { id: "s3", date: "2026-11-06", symbol: "SPY", side: "short", entry: 591.2, exit: 587.0, qty: 5, fees: 1 },
  { id: "s4", date: "2026-11-10", symbol: "TSLA", side: "long", entry: 251.0, exit: 249.2, qty: 10, fees: 1 },
  { id: "s5", date: "2026-11-12", symbol: "AAPL", side: "long", entry: 224.3, exit: 229.9, qty: 8, fees: 1 },
  { id: "s6", date: "2026-11-17", symbol: "QQQ", side: "short", entry: 512.8, exit: 516.1, qty: 4, fees: 1 },
  { id: "s7", date: "2026-11-19", symbol: "TSLA", side: "long", entry: 257.4, exit: 266.0, qty: 6, fees: 1 },
];
