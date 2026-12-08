import { Sticker } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { ArtifactCard } from "../components/Cards";
import { ARTIFACTS, ARTIFACT_FILTERS, type ArtifactFilter } from "../data/artifacts";
import { cx } from "../lib/cx";

export default function Artifacts() {
  const [filter, setFilter] = useState<ArtifactFilter>("All");
  const visible = filter === "All" ? ARTIFACTS : ARTIFACTS.filter((a) => a.category === filter);

  return (
    <div className="page page--wide">
      <header className="page-head">
        <div>
          <p className="eyebrow">Artifacts</p>
          <h1 className="display display--sm">Interactive proofs of work</h1>
          <p className="lede">
            Small, working web tools and documents built around Abrham’s real background — dispatch, VIN decoding, pre-shift inspections, trade analytics and his resume. Every simulation and sample dataset is clearly labeled.
          </p>
        </div>
        <Link to="/customize" className="btn btn--ghost">
          <Sticker size={15} aria-hidden="true" /> Customize laptop
        </Link>
      </header>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter artifacts">
          {ARTIFACT_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={cx("tab", filter === f && "is-on")}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="count" aria-live="polite">
          {visible.length} {visible.length === 1 ? "artifact" : "artifacts"}
        </span>
      </div>

      <div className="card-grid card-grid--artifacts">
        {visible.map((artifact) => (
          <ArtifactCard key={artifact.slug} artifact={artifact} />
        ))}
      </div>
    </div>
  );
}
