import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { cx } from "../../lib/cx";
import { decodeVin, rankInventory, type RankWeights } from "./decoder";
import { SAMPLE_INVENTORY, SAMPLE_VIN } from "./inventory";

const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat("en-US");

export default function VinDecoder() {
  const [vin, setVin] = useState(SAMPLE_VIN);
  const [weights, setWeights] = useState<RankWeights>({ price: 45, mileage: 25, hardware: 30 });

  const decoded = useMemo(() => decodeVin(vin), [vin]);
  const ranked = useMemo(() => rankInventory(SAMPLE_INVENTORY, weights), [weights]);

  return (
    <div className="vin">
      <section className="vin__card" aria-labelledby="vin-input-label">
        <div className="vin__head">
          <label id="vin-input-label" htmlFor="vin-field" className="section-title">
            Decode &amp; validate a 17-character VIN
          </label>
          <span className={cx("pill-badge", decoded.valid ? "pill-badge--ok" : "pill-badge--warn")}>
            {decoded.valid ? (
              <><CheckCircle2 size={13} aria-hidden="true" /> Valid ISO 3779 check digit ({decoded.actualCheckDigit})</>
            ) : (
              <><AlertTriangle size={13} aria-hidden="true" /> {decoded.issues.includes("length") ? `${decoded.vin.length}/17 chars` : decoded.issues.includes("characters") ? "Invalid VIN chars (no I, O, Q)" : `Check digit mismatch (expected ${decoded.expectedCheckDigit})`}</>
            )}
          </span>
        </div>

        <input
          id="vin-field"
          className="vin__input"
          type="text"
          value={vin}
          maxLength={22}
          spellCheck={false}
          autoComplete="off"
          placeholder="Paste a 17-character Tesla VIN…"
          onChange={(e) => setVin(e.target.value)}
        />

        <div className="vin__samples">
          <span>Try sample:</span>
          {SAMPLE_INVENTORY.slice(0, 4).map((car) => (
            <button key={car.vin} type="button" className={cx("sample-chip", vin.toUpperCase() === car.vin && "is-on")} onClick={() => setVin(car.vin)}>
              {car.trim.split(" ").slice(0, 2).join(" ")} ({car.vin.slice(9, 11)})
            </button>
          ))}
        </div>

        <dl className="decode-grid">
          <div><dt>Manufacturer</dt><dd>{decoded.manufacturer ?? "Unknown / Non-Tesla"}</dd></div>
          <div><dt>Model</dt><dd>{decoded.model ?? "—"}</dd></div>
          <div><dt>Model year</dt><dd>{decoded.modelYear ?? "—"}</dd></div>
          <div><dt>Assembly plant</dt><dd>{decoded.plant ?? "—"}</dd></div>
          <div><dt>Drive unit</dt><dd>{decoded.driveUnit ?? "—"}</dd></div>
          <div><dt>Serial</dt><dd className="mono-inline">{decoded.serial ?? "—"}</dd></div>
        </dl>

        <div className={cx("hw-banner", `hw-banner--${decoded.hardware.guess.toLowerCase().replace(".", "")}`)}>
          <div>
            <strong>Hardware heuristic: {decoded.hardware.guess}</strong>{" "}
            <span className="hw-banner__conf">({decoded.hardware.confidence})</span>
            <p>{decoded.hardware.reason}</p>
          </div>
          <span className="hw-banner__note">
            <ShieldAlert size={14} aria-hidden="true" /> Heuristic only — verify on vehicle
          </span>
        </div>
      </section>

      <section className="vin__card" aria-labelledby="ranker-title">
        <div className="vin__head">
          <div>
            <h2 id="ranker-title" className="section-title">Sample inventory ranker</h2>
            <p className="vin__sub">Illustrative listings ranked live by your weights. Click any row to decode its VIN above.</p>
          </div>
        </div>

        <div className="weight-grid">
          <label className="slider">
            <span>Price weight ({weights.price})</span>
            <input type="range" min={0} max={100} value={weights.price} onChange={(e) => setWeights((w) => ({ ...w, price: Number(e.target.value) }))} />
          </label>
          <label className="slider">
            <span>Mileage weight ({weights.mileage})</span>
            <input type="range" min={0} max={100} value={weights.mileage} onChange={(e) => setWeights((w) => ({ ...w, mileage: Number(e.target.value) }))} />
          </label>
          <label className="slider">
            <span>HW4 priority ({weights.hardware})</span>
            <input type="range" min={0} max={100} value={weights.hardware} onChange={(e) => setWeights((w) => ({ ...w, hardware: Number(e.target.value) }))} />
          </label>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Vehicle</th>
                <th>VIN</th>
                <th>Year · Plant</th>
                <th>HW guess</th>
                <th>Price</th>
                <th>Miles</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((car) => (
                <tr key={car.vin} className={cx(vin.toUpperCase() === car.vin && "is-active")} onClick={() => setVin(car.vin)}>
                  <td>{car.rank}</td>
                  <td><strong>{car.trim}</strong></td>
                  <td className="mono-inline">{car.vin}</td>
                  <td>{car.decoded.modelYear} · {car.decoded.plant?.split(",")[0]}</td>
                  <td><span className={cx("hw-pill", `hw-pill--${car.decoded.hardware.guess.toLowerCase()}`)}>{car.decoded.hardware.guess}</span></td>
                  <td>{USD.format(car.price)}</td>
                  <td>{NUM.format(car.mileage)}</td>
                  <td><strong>{car.score.toFixed(1)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
