import { ArrowUpRight, Boxes, PanelRightOpen } from "lucide-react";
import { Link } from "react-router";
import type { ArtifactMeta } from "../data/artifacts";
import type { Project } from "../data/projects";
import { cx } from "../lib/cx";
import { preloadPath } from "../routes";
import { ArtifactThumb } from "./ArtifactThumb";
import { useUi } from "./UiProvider";

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const to = `/projects/${project.slug}`;
  return (
    <Link to={to} className={cx("pcard", compact && "pcard--compact")} onPointerEnter={() => void preloadPath(to)}>
      <div className="pcard__top">
        <span className={`mono mono--${project.accent}`} aria-hidden="true">{project.mono}</span>
        <span className="pcard__year">{project.year}</span>
      </div>
      <h3 className="pcard__name">{project.name}</h3>
      <div className="pcard__kind">{project.kind}</div>
      {!compact && <p className="pcard__blurb">{project.blurb}</p>}
      <div className="pcard__tags">
        {project.stack.slice(0, compact ? 2 : 4).map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
      </div>
      <span className="pcard__cta" aria-hidden="true">
        Open <ArrowUpRight size={14} />
      </span>
    </Link>
  );
}

export function ArtifactCard({ artifact, compact = false }: { artifact: ArtifactMeta; compact?: boolean }) {
  const to = `/artifacts/${artifact.slug}`;
  const { setChatArtifact } = useUi();

  if (compact) {
    return (
      <button
        type="button"
        className={cx("acard", "acard--compact", "acard--btn", `acard--${artifact.accent}`)}
        onPointerEnter={() => void preloadPath(to)}
        onClick={() => setChatArtifact(artifact.slug)}
      >
        <div className="acard__thumb" aria-hidden="true">
          <ArtifactThumb slug={artifact.slug} />
        </div>
        <div className="acard__body">
          <div className="acard__meta">
            <Boxes size={13} aria-hidden="true" />
            <span>{artifact.kindLabel}</span>
            <span className="acard__dot" aria-hidden="true">·</span>
            <span>{artifact.category}</span>
          </div>
          <h3 className="acard__title">{artifact.title}</h3>
          <span className="acard__split-cta">
            <PanelRightOpen size={13} aria-hidden="true" /> Open live beside chat
          </span>
        </div>
      </button>
    );
  }

  return (
    <Link to={to} className={cx("acard", `acard--${artifact.accent}`)} onPointerEnter={() => void preloadPath(to)}>
      <div className="acard__thumb" aria-hidden="true">
        <ArtifactThumb slug={artifact.slug} />
      </div>
      <div className="acard__body">
        <div className="acard__meta">
          <Boxes size={13} aria-hidden="true" />
          <span>{artifact.kindLabel}</span>
          <span className="acard__dot" aria-hidden="true">·</span>
          <span>{artifact.category}</span>
        </div>
        <h3 className="acard__title">{artifact.title}</h3>
        <p className="acard__blurb">{artifact.blurb}</p>
        <span className="badge badge--demo">{artifact.demoLabel}</span>
      </div>
    </Link>
  );
}
