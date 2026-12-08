import { ArrowUpRight, Download, Eye, Mail } from "lucide-react";
import { Link } from "react-router";
import { useUi } from "../components/UiProvider";
import { EDUCATION, EXPERIENCE, PROFILE, SKILLS } from "../data/profile";
import { PROJECTS } from "../data/projects";

export default function Resume() {
  const { setContactOpen } = useUi();

  return (
    <div className="page page--narrow resume">
      <header className="page-head">
        <div>
          <p className="eyebrow">Resume</p>
          <h1 className="display display--sm">{PROFILE.name}</h1>
          <p className="lede">
            {PROFILE.title} · {PROFILE.location}
          </p>
        </div>
        <div className="btnrow">
          <a className="btn btn--primary" href={PROFILE.resumePdf} download="Abrham-Habtu-Resume.pdf">
            <Download size={15} aria-hidden="true" /> Download PDF
          </a>
          <Link className="btn btn--ghost" to="/artifacts/resume">
            <Eye size={15} aria-hidden="true" /> Inline viewer
          </Link>
        </div>
      </header>

      <section className="resume__section" aria-labelledby="res-exp">
        <h2 id="res-exp" className="section-title">Experience</h2>
        <ol className="timeline">
          {EXPERIENCE.map((job) => (
            <li key={job.id} className="timeline__item">
              <div className="timeline__head">
                <div>
                  <h3 className="timeline__role">{job.role}</h3>
                  <div className="timeline__org">{job.org} · {job.place}</div>
                </div>
                <span className="timeline__dates">{job.dates}</span>
              </div>
              <ul className="timeline__points">
                {job.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="resume__section" aria-labelledby="res-edu">
        <h2 id="res-edu" className="section-title">Education</h2>
        <div className="edu-list">
          {EDUCATION.map((ed) => (
            <div key={ed.degree} className="edu-row">
              <div>
                <div className="edu-row__degree">{ed.degree}</div>
                <div className="edu-row__school">{ed.school}</div>
              </div>
              <div className="edu-row__dates">{ed.dates}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="resume__section" aria-labelledby="res-skills">
        <h2 id="res-skills" className="section-title">Skills &amp; Certifications</h2>
        <div className="skills-grid">
          {(Object.entries(SKILLS) as Array<[string, readonly string[]]>).map(([group, items]) => (
            <div key={group} className="skills-card">
              <h3>{group}</h3>
              <div className="tag-list">
                {items.map((item) => (
                  <span key={item} className="tag">{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="resume__section" aria-labelledby="res-projects">
        <h2 id="res-projects" className="section-title">Selected Software Projects</h2>
        <div className="res-projects">
          {PROJECTS.filter((p) => p.category === "Software").map((p) => (
            <Link key={p.slug} to={`/projects/${p.slug}`} className="res-project">
              <div>
                <strong>{p.name}</strong> <span>· {p.kind} ({p.year})</span>
                <p>{p.blurb}</p>
              </div>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <footer className="resume__foot">
        <button type="button" className="btn btn--primary" onClick={() => setContactOpen(true)}>
          <Mail size={15} aria-hidden="true" /> Contact Abrham
        </button>
        <a className="btn btn--ghost" href={PROFILE.resumePdf} target="_blank" rel="noopener noreferrer">
          Open raw PDF <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
