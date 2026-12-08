/**
 * Las Vegas Fleet Dispatch Simulator — pure, deterministic simulation core.
 *
 * Everything is serializable data. `step()` never mutates its input and never
 * touches Math.random — randomness comes from a Mulberry32 state carried in the
 * simulation state, so the same seed + the same actions always replay exactly.
 *
 * The map is a STYLIZED grid of real Las Vegas corridor names; it is not to scale.
 */
import { nextRandom } from "../../lib/rng";

export type Strategy = "nearest" | "balanced";
export type ScenarioId = "normal" | "f1-closure" | "convention-surge" | "desert-heat" | "airport-wave";

export interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  summary: string;
  demandMult: number;
  batteryMult: number;
  hotspotBoost?: { name: string; mult: number };
  stripClosed?: boolean;
}

export const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
  normal: {
    id: "normal",
    label: "Normal Vegas night",
    summary: "Baseline Las Vegas corridor demand and standard EV drain.",
    demandMult: 1,
    batteryMult: 1,
  },
  "f1-closure": {
    id: "f1-closure",
    label: "F1 Strip closure",
    summary: "Las Vegas Blvd closed between Sahara & Tropicana — fleet detours via Koval.",
    demandMult: 1.25,
    batteryMult: 1.15,
    stripClosed: true,
  },
  "convention-surge": {
    id: "convention-surge",
    label: "Convention surge",
    summary: "CES / Convention Center outflow spikes demand 4× at the hall.",
    demandMult: 1.5,
    batteryMult: 1.1,
    hotspotBoost: { name: "Convention Center", mult: 4 },
  },
  "desert-heat": {
    id: "desert-heat",
    label: "115°F battery drain",
    summary: "Vegas summer HVAC load doubles battery burn — charging cadence becomes critical.",
    demandMult: 1.1,
    batteryMult: 2.1,
  },
  "airport-wave": {
    id: "airport-wave",
    label: "Airport wave (LAS)",
    summary: "Evening arrival wave floods Harry Reid Intl with Strip-bound pickups.",
    demandMult: 1.4,
    batteryMult: 1.05,
    hotspotBoost: { name: "Harry Reid Intl (LAS)", mult: 4 },
  },
};

export interface Point {
  x: number;
  y: number;
}

export interface Hotspot extends Point {
  name: string;
  weight: number;
}

export type VehicleStatus = "idle" | "toPickup" | "onTrip" | "toDepot" | "charging";

export interface Vehicle {
  id: string;
  pos: Point;
  path: Point[];
  status: VehicleStatus;
  requestId: number | null;
  battery: number;
  trips: number;
  busyTicks: number;
  distance: number;
}

export type RequestStatus = "waiting" | "assigned" | "riding" | "done" | "cancelled";

export interface RideRequest {
  id: number;
  pickup: Point;
  dropoff: Point;
  pickupName: string;
  dropoffName: string;
  createdAt: number;
  status: RequestStatus;
  vehicleId: string | null;
  pickedUpAt: number | null;
}

export interface SimConfig {
  seed: number;
  vehicleCount: number;
  /** Expected new requests per tick (0–1.5). */
  demand: number;
  strategy: Strategy;
  scenario?: ScenarioId;
}

export interface SimStats {
  spawned: number;
  pickedUp: number;
  completed: number;
  cancelled: number;
  totalWait: number;
}

export interface SimState {
  tick: number;
  rng: number;
  config: SimConfig;
  vehicles: Vehicle[];
  requests: RideRequest[];
  nextRequestId: number;
  stats: SimStats;
}

export interface Kpis {
  avgWait: number;
  utilization: number;
  queue: number;
  completed: number;
  cancelled: number;
  /** Std-dev of per-vehicle trip counts — lower means work is spread more evenly. */
  tripSpread: number;
  activeVehicles: number;
}

/* ---------------- Map ---------------- */

export const GRID = { cols: 6, rows: 6 } as const;
export const NS_CORRIDORS = ["Decatur", "Valley View", "Las Vegas Blvd", "Koval", "Paradise", "Maryland Pkwy"] as const;
export const EW_CORRIDORS = ["Charleston", "Sahara", "Desert Inn", "Flamingo", "Tropicana", "Russell"] as const;

export const HOTSPOTS: Hotspot[] = [
  { name: "Downtown · Fremont St", x: 2, y: 0, weight: 3 },
  { name: "Arts District", x: 2, y: 1, weight: 1 },
  { name: "Convention Center", x: 4, y: 2, weight: 3 },
  { name: "Chinatown", x: 0, y: 2, weight: 1.5 },
  { name: "Strip · Center", x: 2, y: 3, weight: 5 },
  { name: "Strip · South", x: 2, y: 4, weight: 4 },
  { name: "UNLV", x: 5, y: 4, weight: 1.5 },
  { name: "Harry Reid Intl (LAS)", x: 4, y: 5, weight: 4 },
];

export const DEPOT: Point & { name: string } = { name: "Depot · charging", x: 1, y: 5 };

export const SPEED = 0.25; // grid units per tick
export const BATTERY_PER_UNIT = 1.4;
export const LOW_BATTERY = 22;
export const CHARGE_RATE = 3;
export const CHARGED = 92;
export const MAX_WAIT = 30; // ticks before a rider gives up
export const BALANCE_WEIGHT = 2.4;

/* ---------------- Helpers ---------------- */

export function manhattan(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Checks if a single axis-aligned leg enters the closed F1 Strip segment (x = 2, y ∈ (1, 4)). */
function touchesClosedStrip(a: Point, b: Point): boolean {
  if (a.x === 2 && b.x === 2 && a.y !== b.y) {
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y, b.y);
    return lo < 4 && hi > 1;
  }
  return false;
}

/** Expands any vertical leg that would drive along the closed Strip segment via Koval (x = 3). */
function appendSafeLeg(path: Point[], from: Point, to: Point, stripClosed: boolean): void {
  if (from.x === to.x && from.y === to.y) return;
  if (stripClosed && touchesClosedStrip(from, to)) {
    // Detour east onto Koval (x = 3), then rejoin at destination y
    path.push({ x: 3, y: from.y }, { x: 3, y: to.y }, { x: to.x, y: to.y });
    return;
  }
  path.push({ x: to.x, y: to.y });
}

/** L-shaped route between grid intersections; detours every leg around closed Strip segments during F1. */
export function routeBetween(from: Point, to: Point, xFirst: boolean, stripClosed = false): Point[] {
  if (from.x === to.x && from.y === to.y) return [];
  const corner = xFirst ? { x: to.x, y: from.y } : { x: from.x, y: to.y };
  const path: Point[] = [];
  let cursor = from;
  if (corner.x !== from.x || corner.y !== from.y) {
    appendSafeLeg(path, cursor, corner, stripClosed);
    cursor = corner;
  }
  if (to.x !== cursor.x || to.y !== cursor.y) {
    appendSafeLeg(path, cursor, to, stripClosed);
  }
  // Remove any consecutive duplicate waypoints
  return path.filter((pt, i) => i === 0 || pt.x !== path[i - 1]!.x || pt.y !== path[i - 1]!.y);
}

function random(state: { rng: number }): number {
  const [value, next] = nextRandom(state.rng);
  state.rng = next;
  return value;
}

function pickHotspot(state: { rng: number }, exclude?: string, scenarioId: ScenarioId = "normal"): Hotspot {
  const spec = SCENARIOS[scenarioId] ?? SCENARIOS.normal;
  const pool = HOTSPOTS.filter((h) => h.name !== exclude);
  const weightOf = (h: Hotspot) => (spec.hotspotBoost && h.name === spec.hotspotBoost.name ? h.weight * spec.hotspotBoost.mult : h.weight);
  const total = pool.reduce((s, h) => s + weightOf(h), 0);
  let r = random(state) * total;
  for (const h of pool) {
    r -= weightOf(h);
    if (r <= 0) return h;
  }
  return pool[pool.length - 1]!;
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/* ---------------- Construction ---------------- */

export const DEFAULT_CONFIG: SimConfig = { seed: 702, vehicleCount: 8, demand: 0.42, strategy: "nearest" };

export function createSim(config: Partial<SimConfig> = {}): SimState {
  const cfg: SimConfig = { ...DEFAULT_CONFIG, ...config };
  const state = { rng: cfg.seed >>> 0 };
  const vehicles: Vehicle[] = Array.from({ length: cfg.vehicleCount }, (_, i) => {
    const spot = i === 0 ? DEPOT : pickHotspot(state);
    return {
      id: "AV-" + String(i + 1).padStart(2, "0"),
      pos: { x: spot.x, y: spot.y },
      path: [],
      status: "idle" as const,
      requestId: null,
      battery: 55 + Math.floor(random(state) * 45),
      trips: 0,
      busyTicks: 0,
      distance: 0,
    };
  });
  return {
    tick: 0,
    rng: state.rng,
    config: cfg,
    vehicles,
    requests: [],
    nextRequestId: 1,
    stats: { spawned: 0, pickedUp: 0, completed: 0, cancelled: 0, totalWait: 0 },
  };
}

function cloneState(s: SimState): SimState {
  return {
    ...s,
    config: { ...s.config },
    stats: { ...s.stats },
    vehicles: s.vehicles.map((v) => ({ ...v, pos: { ...v.pos }, path: v.path.map((p) => ({ ...p })) })),
    requests: s.requests.map((r) => ({ ...r })),
  };
}

function addRequest(s: SimState): void {
  const sc = s.config.scenario ?? "normal";
  const from = pickHotspot(s, undefined, sc);
  const to = pickHotspot(s, from.name, sc);
  s.requests.push({
    id: s.nextRequestId++,
    pickup: { x: from.x, y: from.y },
    dropoff: { x: to.x, y: to.y },
    pickupName: from.name,
    dropoffName: to.name,
    createdAt: s.tick,
    status: "waiting",
    vehicleId: null,
    pickedUpAt: null,
  });
  s.stats.spawned++;
}

/* ---------------- Dispatch ---------------- */

export function chooseVehicle(vehicles: Vehicle[], pickup: Point, strategy: Strategy, minBattery = LOW_BATTERY): Vehicle | null {
  const idle = vehicles.filter((v) => v.status === "idle" && v.battery > minBattery);
  if (idle.length === 0) return null;
  const minTrips = Math.min(...vehicles.map((v) => v.trips));
  let best: Vehicle | null = null;
  let bestCost = Infinity;
  for (const v of idle) {
    const dist = manhattan(v.pos, pickup);
    const cost = strategy === "nearest" ? dist : dist + BALANCE_WEIGHT * (v.trips - minTrips);
    if (cost < bestCost - 1e-9) {
      best = v;
      bestCost = cost;
    }
  }
  return best;
}

function dispatch(s: SimState): void {
  const spec = SCENARIOS[s.config.scenario ?? "normal"] ?? SCENARIOS.normal;
  const stripClosed = Boolean(spec.stripClosed);
  const reserve = Math.min(46, Math.round(LOW_BATTERY * spec.batteryMult));
  for (const req of s.requests) {
    if (req.status !== "waiting") continue;
    const v = chooseVehicle(s.vehicles, req.pickup, s.config.strategy, reserve);
    if (!v) break;
    const xFirst = Number(v.id.slice(3)) % 2 === 0;
    v.status = "toPickup";
    v.requestId = req.id;
    v.path = routeBetween(v.pos, req.pickup, xFirst, stripClosed);
    req.status = "assigned";
    req.vehicleId = v.id;
  }
}

/* ---------------- Movement ---------------- */

function advance(v: Vehicle, batteryMult = 1): { arrived: boolean; depleted: boolean } {
  let budget = SPEED;
  const burnRate = BATTERY_PER_UNIT * batteryMult;
  while (budget > 1e-9 && v.path.length > 0) {
    if (v.battery <= 0) {
      v.battery = 0;
      return { arrived: false, depleted: true };
    }
    const maxDistOnCharge = v.battery / burnRate;
    const target = v.path[0]!;
    const d = manhattan(v.pos, target);
    const stepBudget = Math.min(budget, maxDistOnCharge);
    if (d <= stepBudget + 1e-9) {
      v.pos = { x: target.x, y: target.y };
      v.path.shift();
      budget -= d;
      v.distance += d;
      v.battery = Math.max(0, v.battery - d * burnRate);
    } else {
      const dx = Math.sign(target.x - v.pos.x);
      const dy = Math.sign(target.y - v.pos.y);
      v.pos = { x: round(v.pos.x + dx * stepBudget), y: round(v.pos.y + dy * stepBudget) };
      v.distance += stepBudget;
      v.battery = Math.max(0, v.battery - stepBudget * burnRate);
      budget = 0;
      if (v.battery <= 1e-6) {
        v.battery = 0;
        v.distance = round(v.distance);
        return { arrived: false, depleted: true };
      }
    }
  }
  v.battery = round(v.battery);
  v.distance = round(v.distance);
  return { arrived: v.path.length === 0, depleted: v.battery <= 0 && v.path.length > 0 };
}

function sendToDepotIfLow(v: Vehicle, stripClosed = false, reserve = LOW_BATTERY): void {
  if (v.battery <= reserve) {
    v.status = "toDepot";
    v.path = routeBetween(v.pos, DEPOT, true, stripClosed);
    if (v.path.length === 0) v.status = "charging";
  }
}

/* ---------------- Step ---------------- */

export interface StepOptions {
  /** Force-spawn this many extra requests this tick (the "Spawn" button). */
  spawn?: number;
}

export function step(prev: SimState, options: StepOptions = {}): SimState {
  const s = cloneState(prev);
  const spec = SCENARIOS[s.config.scenario ?? "normal"] ?? SCENARIOS.normal;
  s.tick++;

  // 1. Demand.
  const demand = Math.max(0, s.config.demand * spec.demandMult);
  let budget = demand;
  while (budget > 0) {
    if (random(s) < Math.min(1, budget)) addRequest(s);
    budget -= 1;
  }
  for (let i = 0; i < (options.spawn ?? 0); i++) addRequest(s);

  // 2. Riders who waited too long give up.
  for (const req of s.requests) {
    if (req.status === "waiting" && s.tick - req.createdAt > MAX_WAIT) {
      req.status = "cancelled";
      s.stats.cancelled++;
    }
  }

  // 3. Dispatch.
  dispatch(s);

  // 4. Move + lifecycle.
  const reserve = Math.min(46, Math.round(LOW_BATTERY * spec.batteryMult));
  const stripClosed = Boolean(spec.stripClosed);
  for (const v of s.vehicles) {
    if (v.status === "charging") {
      v.battery = Math.min(100, round(v.battery + CHARGE_RATE));
      if (v.battery >= CHARGED) v.status = "idle";
      continue;
    }
    if (v.status === "idle") {
      if (spec.batteryMult > 1) sendToDepotIfLow(v, stripClosed, reserve);
      continue;
    }
    if (v.status === "toPickup" || v.status === "onTrip") v.busyTicks++;
    const { arrived, depleted } = advance(v, spec.batteryMult);
    if (depleted) {
      // Vehicle ran out of charge mid-route: never move on 0%, recover to depot charger and cancel active ride.
      const strandedReq = s.requests.find((r) => r.id === v.requestId);
      if (strandedReq && (strandedReq.status === "assigned" || strandedReq.status === "riding")) {
        strandedReq.status = "cancelled";
        s.stats.cancelled++;
      }
      v.requestId = null;
      v.pos = { x: DEPOT.x, y: DEPOT.y };
      v.path = [];
      v.status = "charging";
      continue;
    }
    if (!arrived) continue;
    const req = s.requests.find((r) => r.id === v.requestId);
    if (v.status === "toPickup" && req) {
      req.status = "riding";
      req.pickedUpAt = s.tick;
      s.stats.pickedUp++;
      s.stats.totalWait += s.tick - req.createdAt;
      v.status = "onTrip";
      v.path = routeBetween(v.pos, req.dropoff, Number(v.id.slice(3)) % 2 === 1, stripClosed);
      if (v.path.length === 0) v.path = [];
    } else if (v.status === "onTrip" && req) {
      req.status = "done";
      s.stats.completed++;
      v.trips++;
      v.requestId = null;
      v.status = "idle";
      sendToDepotIfLow(v, stripClosed, reserve);
    } else if (v.status === "toDepot") {
      v.status = "charging";
    }
  }

  // 5. Keep the request log bounded (finished requests are already in stats).
  const live = s.requests.filter((r) => r.status === "waiting" || r.status === "assigned" || r.status === "riding");
  const finished = s.requests.filter((r) => r.status === "done" || r.status === "cancelled").slice(-24);
  s.requests = [...finished, ...live].sort((a, b) => a.id - b.id);
  return s;
}

export function run(state: SimState, ticks: number): SimState {
  let s = state;
  for (let i = 0; i < ticks; i++) s = step(s);
  return s;
}

export function setStrategy(state: SimState, strategy: Strategy): SimState {
  return { ...state, config: { ...state.config, strategy } };
}

export function setDemand(state: SimState, demand: number): SimState {
  return { ...state, config: { ...state.config, demand: Math.max(0, Math.min(1.5, demand)) } };
}

/* ---------------- KPIs ---------------- */

export function kpis(s: SimState): Kpis {
  const n = s.vehicles.length || 1;
  const trips = s.vehicles.map((v) => v.trips);
  const mean = trips.reduce((a, b) => a + b, 0) / n;
  const variance = trips.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const busy = s.vehicles.reduce((a, v) => a + v.busyTicks, 0);
  return {
    avgWait: s.stats.pickedUp ? round(s.stats.totalWait / s.stats.pickedUp) : 0,
    utilization: s.tick ? round(busy / (n * s.tick)) : 0,
    queue: s.requests.filter((r) => r.status === "waiting").length,
    completed: s.stats.completed,
    cancelled: s.stats.cancelled,
    tripSpread: round(Math.sqrt(variance)),
    activeVehicles: s.vehicles.filter((v) => v.status === "toPickup" || v.status === "onTrip").length,
  };
}
