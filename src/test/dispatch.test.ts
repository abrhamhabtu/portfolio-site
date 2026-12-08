import { describe, expect, it } from "vitest";
import { chooseVehicle, createSim, kpis, manhattan, routeBetween, run, setStrategy, step, type Vehicle } from "../features/dispatch/sim";

describe("dispatch simulation", () => {
  it("is deterministic for a given seed", () => {
    const a = run(createSim({ seed: 42 }), 300);
    const b = run(createSim({ seed: 42 }), 300);
    expect(a).toEqual(b);
  });

  it("different seeds diverge", () => {
    const a = run(createSim({ seed: 1 }), 120);
    const b = run(createSim({ seed: 2 }), 120);
    expect(a.stats).not.toEqual(b.stats);
  });

  it("never mutates the previous state", () => {
    const s0 = createSim({ seed: 9 });
    const snapshot = JSON.parse(JSON.stringify(s0));
    step(s0, { spawn: 3 });
    expect(s0).toEqual(snapshot);
  });

  it("spawn option adds requests", () => {
    const s = step(createSim({ seed: 3, demand: 0 }), { spawn: 2 });
    expect(s.stats.spawned).toBe(2);
  });

  it("produces sane KPIs over a long run", () => {
    const s = run(createSim({ seed: 702 }), 600);
    const k = kpis(s);
    expect(k.completed).toBeGreaterThan(50);
    expect(k.utilization).toBeGreaterThan(0);
    expect(k.utilization).toBeLessThanOrEqual(1);
    expect(k.avgWait).toBeGreaterThan(0);
    for (const v of s.vehicles) {
      expect(v.battery).toBeGreaterThanOrEqual(0);
      expect(v.battery).toBeLessThanOrEqual(100);
    }
  });

  it("balanced utilization spreads trips more evenly than nearest (averaged over seeds)", () => {
    let nearest = 0;
    let balanced = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      nearest += kpis(run(createSim({ seed, strategy: "nearest" }), 500)).tripSpread;
      balanced += kpis(run(setStrategy(createSim({ seed }), "balanced"), 500)).tripSpread;
    }
    expect(balanced).toBeLessThan(nearest);
  });

  it("nearest picks the closest idle vehicle; balanced penalizes busy vehicles", () => {
    const mk = (id: string, x: number, trips: number): Vehicle => ({ id, pos: { x, y: 0 }, path: [], status: "idle", requestId: null, battery: 80, trips, busyTicks: 0, distance: 0 });
    const fleet = [mk("AV-01", 1, 10), mk("AV-02", 3, 0)];
    expect(chooseVehicle(fleet, { x: 0, y: 0 }, "nearest")!.id).toBe("AV-01");
    expect(chooseVehicle(fleet, { x: 0, y: 0 }, "balanced")!.id).toBe("AV-02");
  });

  it("skips low-battery and busy vehicles", () => {
    const v: Vehicle = { id: "AV-01", pos: { x: 0, y: 0 }, path: [], status: "idle", requestId: null, battery: 10, trips: 0, busyTicks: 0, distance: 0 };
    expect(chooseVehicle([v], { x: 1, y: 1 }, "nearest")).toBeNull();
    expect(chooseVehicle([{ ...v, battery: 90, status: "onTrip" }], { x: 1, y: 1 }, "nearest")).toBeNull();
  });

  it("routes are L-shaped and cover the manhattan distance", () => {
    const from = { x: 0, y: 0 };
    const to = { x: 3, y: 2 };
    const path = routeBetween(from, to, true);
    expect(path).toEqual([{ x: 3, y: 0 }, { x: 3, y: 2 }]);
    expect(manhattan(from, path[0]!) + manhattan(path[0]!, path[1]!)).toBe(manhattan(from, to));
    expect(routeBetween(from, from, true)).toEqual([]);
  });
});
