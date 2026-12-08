import { ArrowLeft, ArrowUpRight, CheckCircle2, MessageSquare } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { useChats } from "../chat/store";
import { GitHubIcon } from "../components/BrandIcons";
import { ArtifactCard } from "../components/Cards";
import { getArtifact } from "../data/artifacts";
import { getProject, type Project } from "../data/projects";

function ProjectMock({ project }: { project: Project }) {
  if (project.preview === "office") {
    return (
      <div className="pmock pmock--office" aria-hidden="true">
        <div className="pmock__chrome">
          <span className="pmock__dot" />
          <span className="pmock__dot" />
          <span className="pmock__dot" />
          <span className="pmock__url">agent-office · Floor 02 · 3 active desks</span>
        </div>
        <div className="pmock__body">
          <div className="pmock__row pmock__row--hi">
            <span className="pmock__mono">Desk 01 · Claude Code</span>
            <span className="pmock__pill pmock__pill--clay">Live Terminal</span>
            <span className="pmock__score">PR #41</span>
          </div>
          <div className="pmock__row">
            <span className="pmock__mono">Desk 02 · Codex / Sol</span>
            <span className="pmock__pill">Read-only Review</span>
            <span className="pmock__score">PR #42</span>
          </div>
          <div className="pmock__row">
            <span className="pmock__mono">Kitchen · Coffee Buzz</span>
            <span className="pmock__pill">2× Walk Speed</span>
            <span className="pmock__score">☕ Ready</span>
          </div>
        </div>
      </div>
    );
  }
  if (project.preview === "flow") {
    return (
      <div className="pmock pmock--flow" aria-hidden="true">
        <div className="pmock__lanes">
          <span>1. Instagram Comment: &ldquo;FLEET&rdquo;</span>
          <span>→</span>
          <span>2. Cloudflare Edge Worker</span>
          <span>→</span>
          <span>3. Follower Check</span>
          <span>→</span>
          <span>4. Instant DM + D1 Inbox</span>
        </div>
      </div>
    );
  }
  if (project.preview === "map3d") {
    return (
      <div className="pmock pmock--dispatch" aria-hidden="true">
        <div className="pmock__kpis">
          <div><span>3D Footprints</span><strong>23,764</strong></div>
          <div><span>Test Rides</span><strong>69 automated</strong></div>
          <div><span>Rail Clearance</span><strong>≥ 5.6 m</strong></div>
        </div>
        <div className="pmock__lanes">
          <span>MapLibre Mercator Projection</span>
          <span>Google Raster + Satellite</span>
          <span>OSM Lane Graph &amp; Bridges</span>
          <span>Road Elevation Solver</span>
        </div>
      </div>
    );
  }
  if (project.preview === "extension") {
    return (
      <div className="pmock pmock--extension" aria-hidden="true">
        <div className="pmock__chrome">
          <span className="pmock__dot" />
          <span className="pmock__dot" />
          <span className="pmock__dot" />
          <span className="pmock__url">tesla.com/inventory · Manifest V3</span>
        </div>
        <div className="pmock__body">
          <div className="pmock__row pmock__row--hi">
            <span className="pmock__mono">7SAYGDEE…RA100423</span>
            <span className="pmock__pill pmock__pill--clay">HW4 likely</span>
            <span className="pmock__score">94 / 100</span>
          </div>
          <div className="pmock__row">
            <span className="pmock__mono">5YJ3E1EB…RF145502</span>
            <span className="pmock__pill pmock__pill--clay">HW4 likely</span>
            <span className="pmock__score">89 / 100</span>
          </div>
          <div className="pmock__row">
            <span className="pmock__mono">5YJYGDEE…PF218840</span>
            <span className="pmock__pill">Transition</span>
            <span className="pmock__score">76 / 100</span>
          </div>
        </div>
      </div>
    );
  }
  if (project.preview === "dashboard") {
    return (
      <div className="pmock pmock--dashboard" aria-hidden="true">
        <div className="pmock__kpis">
          <div><span>Win rate</span><strong>57.1%</strong></div>
          <div><span>Expectancy</span><strong>+$38.40</strong></div>
          <div><span>Profit factor</span><strong>2.42</strong></div>
        </div>
        <svg viewBox="0 0 280 84" className="pmock__chart">
          <path d="M8 68 L52 54 L94 60 L142 36 L190 42 L236 22 L272 14 L272 78 L8 78 Z" className="pmock__area" />
          <path d="M8 68 L52 54 L94 60 L142 36 L190 42 L236 22 L272 14" className="pmock__line" />
        </svg>
        <div className="pmock__caption">Illustrative layout preview · Next.js + TypeScript + Tailwind</div>
      </div>
    );
  }
  if (project.preview === "mobile") {
    return (
      <div className="pmock pmock--mobile" aria-hidden="true">
        <div className="pmock__phone">
          <div className="pmock__notch" />
          <div className="pmock__phone-title">VacayMate · Trips</div>
          <div className="pmock__trip">
            <strong>Las Vegas → Zion</strong>
            <span>Room DB · 3 excursions · Reminder on</span>
          </div>
          <div className="pmock__trip">
            <strong>Reno Weekend</strong>
            <span>SQLite local · Synced offline</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="pmock pmock--dispatch" aria-hidden="true">
      <div className="pmock__kpis">
        <div><span>Active corridor</span><strong>Las Vegas Strip</strong></div>
        <div><span>Team size</span><strong>10+ drivers</strong></div>
        <div><span>Shift cadence</span><strong>8–10+ hrs</strong></div>
      </div>
      <div className="pmock__lanes">
        <span>Pre-shift inspection</span>
        <span>GPS live tracking</span>
        <span>Route-conflict resolution</span>
        <span>Shift report + improvements</span>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);
  const { createThread } = useChats();
  const navigate = useNavigate();

  if (!project) {
    return (
      <div className="page page--narrow page--center">
        <div className="empty">
          <h1 className="display display--sm">Project not found</h1>
          <p className="lede">That project slug doesn’t exist.</p>
          <Link to="/projects" className="btn btn--primary">Back to projects</Link>
        </div>
      </div>
    );
  }

  const artifacts = project.artifacts
    .map((s) => getArtifact(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="page page--narrow">
      <Link to="/projects" className="backlink">
        <ArrowLeft size={15} aria-hidden="true" /> All projects
      </Link>

      <header className="detail-head">
        <div className="detail-head__top">
          <span className={`mono mono--${project.accent} mono--lg`} aria-hidden="true">{project.mono}</span>
          <div>
            <p className="eyebrow">{project.kind} · {project.year}</p>
            <h1 className="display display--sm">{project.name}</h1>
          </div>
        </div>
        <p className="lede">{project.summary}</p>
        <div className="btnrow">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate(`/chats/${createThread(project.askPrompt)}`)}
          >
            <MessageSquare size={15} aria-hidden="true" /> Ask Abrham about this
          </button>
          {project.repo && (
            <a className="btn btn--ghost" href={project.repo} target="_blank" rel="noopener noreferrer">
              <GitHubIcon size={15} /> View source on GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      <section className="detail-section" aria-label="Visual summary">
        <ProjectMock project={project} />
      </section>

      <section className="detail-section" aria-labelledby="proj-highlights">
        <h2 id="proj-highlights" className="section-title">What it covers</h2>
        <ul className="check-list">
          {project.highlights.map((h) => (
            <li key={h}>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="detail-section" aria-labelledby="proj-stack">
        <h2 id="proj-stack" className="section-title">Tools &amp; capabilities</h2>
        <div className="tag-list">
          {project.stack.map((t) => (
            <span key={t} className="tag tag--lg">{t}</span>
          ))}
        </div>
      </section>

      {artifacts.length > 0 && (
        <section className="detail-section" aria-labelledby="proj-artifacts">
          <h2 id="proj-artifacts" className="section-title">Try the interactive artifacts</h2>
          <div className="card-grid card-grid--two">
            {artifacts.map((a) => (
              <ArtifactCard key={a.slug} artifact={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
