import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useChats } from "../chat/store";
import { ProjectCard } from "../components/Cards";
import { PROJECTS, PROJECT_FILTERS, type ProjectFilter } from "../data/projects";
import { cx } from "../lib/cx";

export default function Projects() {
  const [filter, setFilter] = useState<ProjectFilter>("All");
  const { createThread } = useChats();
  const navigate = useNavigate();

  const visible = filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <div className="page page--wide">
      <header className="page-head">
        <div>
          <p className="eyebrow">Projects</p>
          <h1 className="display display--sm">Software &amp; real-world fleet work</h1>
          <p className="lede">
            Shipped apps and five-plus years of live vehicle operations in Las Vegas — everything grounded in real work, nothing invented.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => navigate(`/chats/${createThread("What has Abrham built?")}`)}
        >
          <MessageSquare size={15} aria-hidden="true" /> Ask about the work
        </button>
      </header>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter projects">
          {PROJECT_FILTERS.map((f) => (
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
          {visible.length} {visible.length === 1 ? "project" : "projects"}
        </span>
      </div>

      <div className="card-grid card-grid--projects">
        {visible.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
