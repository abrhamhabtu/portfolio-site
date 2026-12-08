import { BatteryCharging, Pause, Play, Plus, RotateCcw, SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "../../hooks/useMediaQuery";
import { cx } from "../../lib/cx";
import {
  createSim,
  DEFAULT_CONFIG,
  DEPOT,
  EW_CORRIDORS,
  GRID,
  HOTSPOTS,
  kpis,
  NS_CORRIDORS,
  run,
  setDemand,
  setStrategy,
  step,
  type SimState,
  type Strategy,
  type Vehicle,
} from "./sim";

const PAD_X = 76;
const PAD_Y = 48;
const CELL = 76;
const W = PAD_X * 2 + (GRID.cols - 1) * CELL;
const H = PAD_Y * 2 + (GRID.rows - 1) * CELL;

const gx = (x: number) => PAD_X + x * CELL;
const gy = (y: number) => PAD_Y + y * CELL;

const STATUS_LABELS: Record<Vehicle["status"], string> = {
  idle: "Idle",
  toPickup: "To pickup",
  onTrip: "On trip",
  toDepot: "To depot",
  charging: "Charging",
};

const SEEDS = [702, 404, 2026] as const;

export default function DispatchSimulator() {
  const reduced = useReducedMotion();
  const [sim, setSim] = useState<SimState>(() => run(createSim(DEFAULT_CONFIG), 18));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSim((s) => step(s));
    }, reduced ? 650 : 280);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const metrics = kpis(sim);
  const activeReqs = sim.requests.filter((r) => r.status === "waiting" || r.status === "assigned" || r.status === "riding");
  const recentReqs = [...sim.requests].reverse().slice(0, 8);

  const switchStrategy = (strategy: Strategy) => {
    setSim((s) => setStrategy(s, strategy));
  };

  const reset = (seed = sim.config.seed) => {
    setPlaying(false);
    setSim(run(createSim({ ...sim.config, seed }), 12));
  };

  return (
    <div className="sim">
      <div className="sim__controls">
        <div className="btnrow">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {playing ? "Pause" : "Run live"}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSim((s) => step(s))}>
            <SkipForward size={14} aria-hidden="true" /> Step
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSim((s) => step(s, { spawn: 2 }))}>
            <Plus size={14} aria-hidden="true" /> Spawn 2 rides
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => reset()}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>

        <div className="sim__toggles">
          <div className="seg" role="radiogroup" aria-label="Dispatch strategy">
            <button type="button" role="radio" aria-checked={sim.config.strategy === "nearest"} className={cx("seg__btn", sim.config.strategy === "nearest" && "is-on")} onClick={() => switchStrategy("nearest")}>
              Nearest
            </button>
            <button type="button" role="radio" aria-checked={sim.config.strategy === "balanced"} className={cx("seg__btn", sim.config.strategy === "balanced" && "is-on")} onClick={() => switchStrategy("balanced")}>
              Balanced
            </button>
          </div>

          <label className="slider">
            <span>Demand ({sim.config.demand.toFixed(2)}/tick)</span>
            <input
              type="range"
              min={0.1}
              max={1.2}
              step={0.05}
              value={sim.config.demand}
              onChange={(e) => setSim((s) => setDemand(s, Number(e.target.value)))}
            />
          </label>

          <label className="select-inline">
            <span>Seed</span>
            <select value={sim.config.seed} onChange={(e) => reset(Number(e.target.value))}>
              {SEEDS.map((seed) => (
                <option key={seed} value={seed}>#{seed}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi"><span className="kpi__label">Tick</span><strong className="kpi__val">{sim.tick}</strong></div>
        <div className="kpi"><span className="kpi__label">Avg wait</span><strong className="kpi__val">{metrics.avgWait.toFixed(1)}t</strong></div>
        <div className="kpi"><span className="kpi__label">Utilization</span><strong className="kpi__val">{Math.round(metrics.utilization * 100)}%</strong></div>
        <div className="kpi"><span className="kpi__label">Completed</span><strong className="kpi__val">{metrics.completed}</strong></div>
        <div className="kpi"><span className="kpi__label">Waiting queue</span><strong className="kpi__val">{metrics.queue}</strong></div>
        <div className="kpi"><span className="kpi__label">Trip spread (σ)</span><strong className="kpi__val">{metrics.tripSpread.toFixed(2)}</strong></div>
      </div>

      <div className="sim__layout">
        <div className="sim__map-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} className="sim__map" role="img" aria-label="Stylized Las Vegas corridor dispatch map">
            {/* Grid corridors */}
            {NS_CORRIDORS.map((name, i) => (
              <g key={name}>
                <line x1={gx(i)} y1={PAD_Y - 12} x2={gx(i)} y2={H - PAD_Y + 12} className={cx("sim__road", i === 2 && "sim__road--strip")} />
                <text x={gx(i)} y={22} textAnchor="middle" className="sim__road-label">{name}</text>
              </g>
            ))}
            {EW_CORRIDORS.map((name, j) => (
              <g key={name}>
                <line x1={PAD_X - 12} y1={gy(j)} x2={W - PAD_X + 12} y2={gy(j)} className="sim__road" />
                <text x={PAD_X - 18} y={gy(j) + 4} textAnchor="end" className="sim__road-label">{name}</text>
              </g>
            ))}

            {/* Hotspots */}
            {HOTSPOTS.map((h) => (
              <g key={h.name} transform={`translate(${gx(h.x)}, ${gy(h.y)})`}>
                <circle r={6} className="sim__hotspot" />
                <text y={-11} textAnchor="middle" className="sim__spot-label">{h.name}</text>
              </g>
            ))}

            {/* Charging depot */}
            <g transform={`translate(${gx(DEPOT.x)}, ${gy(DEPOT.y)})`}>
              <rect x={-9} y={-9} width={18} height={18} rx={4} className="sim__depot" />
              <text y={22} textAnchor="middle" className="sim__depot-label">Depot · EV</text>
            </g>

            {/* Active vehicle routes */}
            {sim.vehicles.map((v) => {
              if (!v.path.length) return null;
              const pts = [v.pos, ...v.path].map((p) => `${gx(p.x)},${gy(p.y)}`).join(" ");
              return <polyline key={v.id + "-path"} points={pts} className={cx("sim__route", `sim__route--${v.status}`)} />;
            })}

            {/* Waiting pickups */}
            {activeReqs.filter((r) => r.status === "waiting").map((r) => (
              <circle key={r.id} cx={gx(r.pickup.x)} cy={gy(r.pickup.y)} r={10} className="sim__ping" />
            ))}

            {/* Vehicles */}
            {sim.vehicles.map((v) => (
              <g key={v.id} transform={`translate(${gx(v.pos.x)}, ${gy(v.pos.y)})`} className={cx("sim__veh", `sim__veh--${v.status}`)}>
                <circle r={11} />
                <text y={3.5} textAnchor="middle" className="sim__veh-id">{v.id.slice(3)}</text>
              </g>
            ))}
          </svg>
          <div className="sim__legend">
            <span><i className="dot dot--idle" /> Idle</span>
            <span><i className="dot dot--toPickup" /> To pickup</span>
            <span><i className="dot dot--onTrip" /> On trip</span>
            <span><i className="dot dot--charging" /> Charging / Depot</span>
          </div>
        </div>

        <div className="sim__side">
          <section className="sim__panel">
            <h3>Fleet telemetry ({metrics.activeVehicles}/{sim.vehicles.length} active)</h3>
            <ul className="veh-list">
              {sim.vehicles.map((v) => (
                <li key={v.id} className="veh-row">
                  <span className="veh-row__id">{v.id}</span>
                  <span className={cx("veh-row__status", `veh-row__status--${v.status}`)}>
                    {v.status === "charging" && <BatteryCharging size={12} aria-hidden="true" />}
                    {STATUS_LABELS[v.status]}
                  </span>
                  <span className="veh-row__trips">{v.trips} trips</span>
                  <span className="veh-row__batt" title={`Battery ${Math.round(v.battery)}%`}>
                    <span className="batt"><span style={{ width: `${Math.round(v.battery)}%` }} /></span>
                    {Math.round(v.battery)}%
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="sim__panel">
            <h3>Dispatch feed</h3>
            <ul className="req-list">
              {recentReqs.length === 0 ? (
                <li className="req-empty">Press Run live or Spawn 2 rides.</li>
              ) : (
                recentReqs.map((r) => (
                  <li key={r.id} className="req-row">
                    <span className="req-row__route">#{r.id} {r.pickupName} → {r.dropoffName}</span>
                    <span className={cx("req-row__tag", `req-row__tag--${r.status}`)}>
                      {r.status}{r.vehicleId ? ` · ${r.vehicleId}` : ""}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
