import { describe, expect, it } from "vitest";
import { computeMetrics, equityPath, isTradeList, SAMPLE_TRADES, tradePnl, type Trade } from "../features/tradepilot/metrics";

const t = (id: string, side: "long" | "short", entry: number, exit: number, qty = 1, fees = 0, date = "2026-01-0" + id): Trade => ({ id, date, symbol: "X", side, entry, exit, qty, fees });

describe("TradePilot metrics", () => {
  it("computes long and short P&L with fees", () => {
    expect(tradePnl(t("1", "long", 100, 110, 2, 1))).toBe(19);
    expect(tradePnl(t("2", "short", 100, 90, 3, 0.5))).toBe(29.5);
    expect(tradePnl(t("3", "short", 100, 105, 1, 0))).toBe(-5);
  });

  it("computes win rate, expectancy, profit factor and drawdown", () => {
    const trades = [t("1", "long", 100, 110), t("2", "long", 100, 95), t("3", "long", 100, 120), t("4", "long", 100, 90)];
    const m = computeMetrics(trades);
    expect(m.trades).toBe(4);
    expect(m.wins).toBe(2);
    expect(m.losses).toBe(2);
    expect(m.winRate).toBe(0.5);
    expect(m.totalPnl).toBe(15);
    expect(m.avgWin).toBe(15);
    expect(m.avgLoss).toBe(-7.5);
    expect(m.expectancy).toBe(3.75);
    expect(m.profitFactor).toBe(2);
    // equity: 0 → 10 → 5 → 25 → 15; peak 25, drawdown 10
    expect(m.maxDrawdown).toBe(10);
    expect(m.equity.map((p) => p.equity)).toEqual([0, 10, 5, 25, 15]);
  });

  it("handles empty journals and no-loss journals", () => {
    const empty = computeMetrics([]);
    expect(empty.trades).toBe(0);
    expect(empty.winRate).toBe(0);
    expect(empty.expectancy).toBe(0);
    expect(computeMetrics([t("1", "long", 1, 2)]).profitFactor).toBeNull();
  });

  it("sorts by date before building the equity curve", () => {
    const m = computeMetrics([t("2", "long", 100, 90, 1, 0, "2026-02-01"), t("1", "long", 100, 130, 1, 0, "2026-01-01")]);
    expect(m.equity.map((p) => p.equity)).toEqual([0, 30, 20]);
  });

  it("builds an SVG path", () => {
    const { line, area } = equityPath(computeMetrics(SAMPLE_TRADES).equity, 300, 100);
    expect(line.startsWith("M")).toBe(true);
    expect(area.endsWith("Z")).toBe(true);
    expect(equityPath([], 10, 10).line).toBe("");
  });

  it("validates persisted trade lists", () => {
    expect(isTradeList(SAMPLE_TRADES)).toBe(true);
    expect(isTradeList([{ id: 1 }])).toBe(false);
    expect(isTradeList("nope")).toBe(false);
  });
});
