import { BatteryCharging, Columns2, Flame, Pause, Play, Plus, RotateCcw, SkipForward } from "lucide-react";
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
  SCENARIOS,
  setDemand,
  setStrategy,
  step,
  type ScenarioId,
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
const SCENARIO_LIST = Object.values(SCENARIOS);

function CorridorMap({ sim, label }: { sim: SimState; label: string }) {
  const stripClosed = Boolean(SCENARIOS[sim.config.scenario ?? "normal"]?.stripClosed);
  const activeReqs = sim.requests.filter((r) => r.status === "waiting" || r.status === "assigned" || r.status === "riding");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sim__map" role="img" aria-label={label}>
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

      {stripClosed && (
        <g>
          <line x1={gx(2)} y1={gy(1)} x2={gx(2)} y2={gy(4)} className="sim__closure" />
          <text x={gx(2) + 8} y={gy(2.5)} className="sim__closure-label">F1 CLOSED</text>
        </g>
      )}

      {HOTSPOTS.map((h) => (
        <g key={h.name} transform={`translate(${gx(h.x)}, ${gy(h.y)})`}>
          <circle r={6} className="sim__hotspot" />
          <text y={-11} textAnchor="middle" className="sim__spot-label">{h.name}</text>
        </g>
      ))}

      <g transform={`translate(${gx(DEPOT.x)}, ${gy(DEPOT.y)})`}>
        <rect x={-9} y={-9} width={18} height={18} rx={4} className="sim__depot" />
        <text y={22} textAnchor="middle" className="sim__depot-label">Depot · EV</text>
      </g>

      {sim.vehicles.map((v) => {
        if (!v.path.length) return null;
        const pts = [v.pos, ...v.path].map((p) => `${gx(p.x)},${gy(p.y)}`).join(" ");
        return <polyline key={v.id + "-path"} points={pts} className={cx("sim__route", `sim__route--${v.status}`)} />;
      })}

      {activeReqs.filter((r) => r.status === "waiting").map((r) => (
        <circle key={r.id} cx={gx(r.pickup.x)} cy={gy(r.pickup.y)} r={10} className="sim__ping" />
      ))}

      {sim.vehicles.map((v) => (
        <g key={v.id} transform={`translate(${gx(v.pos.x)}, ${gy(v.pos.y)})`} className={cx("sim__veh", `sim__veh--${v.status}`)}>
          <circle r={11} />
          <text y={3.5} textAnchor="middle" className="sim__veh-id">{v.id.slice(3)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function DispatchSimulator() {
  const reduced = useReducedMotion();
  const [scenario, setScenario] = useState<ScenarioId>("normal");
  const [raceMode, setRaceMode] = useState(false);
  const [sim, setSim] = useState<SimState>(() => run(createSim(DEFAULT_CONFIG), 18));
  const [raceA, setRaceA] = useState<SimState>(() => run(createSim({ ...DEFAULT_CONFIG, strategy: "nearest" }), 18));
  const [raceB, setRaceB] = useState<SimState>(() => run(createSim({ ...DEFAULT_CONFIG, strategy: "balanced" }), 18));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      if (raceMode) {
        setRaceA((s) => step(s));
        setRaceB((s) => step(s));
      } else {
        setSim((s) => step(s));
      }
    }, reduced ? 650 : 280);
    return () => window.clearInterval(id);
  }, [playing, reduced, raceMode]);

  const resetAll = (nextSeed = sim.config.seed, nextScenario = scenario, nextDemand = sim.config.demand) => {
    setPlaying(false);
    setSim(run(createSim({ ...sim.config, seed: nextSeed, demand: nextDemand, scenario: nextScenario }), 14));
    setRaceA(run(createSim({ ...sim.config, seed: nextSeed, demand: nextDemand, scenario: nextScenario, strategy: "nearest" }), 14));
    setRaceB(run(createSim({ ...sim.config, seed: nextSeed, demand: nextDemand, scenario: nextScenario, strategy: "balanced" }), 14));
  };

  const pickScenario = (sc: ScenarioId) => {
    setScenario(sc);
    resetAll(sim.config.seed, sc, sim.config.demand);
  };

  const stepOnce = (spawn = 0) => {
    if (raceMode) {
      setRaceA((s) => step(s, { spawn }));
      setRaceB((s) => step(s, { spawn }));
    } else {
      setSim((s) => step(s, { spawn }));
    }
  };

  const switchStrategy = (strategy: Strategy) => {
    setSim((s) => setStrategy(s, strategy));
  };

  const metrics = kpis(sim);
  const kpiA = kpis(raceA);
  const kpiB = kpis(raceB);
  const recentReqs = [...sim.requests].reverse().slice(0, 8);
  const activeScenario = SCENARIOS[scenario];

  return (
    <div className="sim">
      <div className="sim__scenarios" role="group" aria-label="Las Vegas operations scenarios">
        <span className="sim__sc-label"><Flame size={13} aria-hidden="true" /> Vegas Scenarios:</span>
        {SCENARIO_LIST.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={cx("sample-chip", scenario === sc.id && "is-on")}
            onClick={() => pickScenario(sc.id)}
          >
            {sc.label}
          </button>
        ))}
      </div>
      <p className="sim__sc-note">{activeScenario.summary}</p>

      <div className="sim__controls">
        <div className="btnrow">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {playing ? "Pause" : "Run live"}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => stepOnce(0)}>
            <SkipForward size={14} aria-hidden="true" /> Step
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => stepOnce(2)}>
            <Plus size={14} aria-hidden="true" /> Spawn 2 rides
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => resetAll()}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
          <button
            type="button"
            className={cx("btn btn--sm", raceMode ? "btn--primary" : "btn--ghost")}
            aria-pressed={raceMode}
            onClick={() => setRaceMode((r) => !r)}
          >
            <Columns2 size={14} aria-hidden="true" /> {raceMode ? "A/B Race ON" : "A/B Race"}
          </button>
        </div>

        <div className="sim__toggles">
          {!raceMode && (
            <div className="seg" role="radiogroup" aria-label="Dispatch strategy">
              <button type="button" role="radio" aria-checked={sim.config.strategy === "nearest"} className={cx("seg__btn", sim.config.strategy === "nearest" && "is-on")} onClick={() => switchStrategy("nearest")}>
                Nearest
              </button>
              <button type="button" role="radio" aria-checked={sim.config.strategy === "balanced"} className={cx("seg__btn", sim.config.strategy === "balanced" && "is-on")} onClick={() => switchStrategy("balanced")}>
                Balanced
              </button>
            </div>
          )}

          <label className="slider">
            <span>Demand ({sim.config.demand.toFixed(2)}/tick)</span>
            <input
              type="range"
              min={0.1}
              max={1.2}
              step={0.05}
              value={sim.config.demand}
              onChange={(e) => {
                const d = Number(e.target.value);
                setSim((s) => setDemand(s, d));
                setRaceA((s) => setDemand(s, d));
                setRaceB((s) => setDemand(s, d));
              }}
            />
          </label>

          <label className="select-inline">
            <span>Seed</span>
            <select value={sim.config.seed} onChange={(e) => resetAll(Number(e.target.value))}>
              {SEEDS.map((seed) => (
                <option key={seed} value={seed}>#{seed}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {raceMode ? (
        <div className="race">
          <div className="race__delta">
            <span>Identical seed <strong>#{raceA.config.seed}</strong> · Tick <strong>{raceA.tick}</strong></span>
            <span>Trip spread (σ): <strong>{kpiA.tripSpread.toFixed(2)}</strong> vs <strong className="is-pos">{kpiB.tripSpread.toFixed(2)}</strong></span>
            <span>Avg wait: <strong>{kpiA.avgWait.toFixed(1)}t</strong> vs <strong>{kpiB.avgWait.toFixed(1)}t</strong></span>
            <span>Completed: <strong>{kpiA.completed}</strong> vs <strong>{kpiB.completed}</strong></span>
          </div>
          <div className="race__grid">
            <section className="sim__map-wrap">
              <div className="race__head">
                <strong>Policy A · Nearest Car</strong>
                <span className="mono-inline">Wait {kpiA.avgWait.toFixed(1)}t · σ {kpiA.tripSpread.toFixed(2)} · Done {kpiA.completed}</span>
              </div>
              <CorridorMap sim={raceA} label="Policy A Nearest Car Las Vegas Map" />
            </section>
            <section className="sim__map-wrap">
              <div className="race__head">
                <strong>Policy B · Balanced Utilization</strong>
                <span className="mono-inline">Wait {kpiB.avgWait.toFixed(1)}t · σ {kpiB.tripSpread.toFixed(2)} · Done {kpiB.completed}</span>
              </div>
              <CorridorMap sim={raceB} label="Policy B Balanced Utilization Las Vegas Map" />
            </section>
          </div>
        </div>
      ) : (
        <>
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
              <CorridorMap sim={sim} label="Stylized Las Vegas corridor dispatch map" />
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
        </>
      )}
    </div>
  );
}
