import * as S from "./data";
import { Icon } from "./icons";

function Panel({ title, kicker, children }) {
  return (
    <div className="panel">
      <div className="panel__inner">
        <div className="panel__head">
          {kicker && <div className="panel__kicker">{kicker}</div>}
          <h1 className="panel__title">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProjectsPanel({ onStar }) {
  return (
    <Panel kicker="Artifacts" title="Things I’ve built">
      <div className="projgrid">
        {S.PROJECTS.map(p => (
          <button key={p.id} className="projcard" onClick={() => onStar(p)}>
            <div className="projcard__top">
              <span className={"mono mono--" + p.accent}>{p.mono}</span>
              <span className="projcard__year">{p.year}</span>
            </div>
            <h3 className="projcard__name">{p.name}</h3>
            <div className="projcard__kind">{p.kind}</div>
            <p className="projcard__blurb">{p.blurb}</p>
            <div className="projcard__tags">{p.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
            <div className="projcard__cta">Ask about this <Icon name="arrow" size={14} /></div>
          </button>
        ))}
      </div>
    </Panel>
  );
}

export function AboutPanel({ onAsk }) {
  const specs = [
    ["Role", "Fleet Ops Leader & Software Engineer"],
    ["Based", "Las Vegas, NV"],
    ["Studying", "M.S. AI Software Engineering"],
    ["Targeting", "Tesla · Waymo · Zoox"],
    ["Written", "June 2026"],
  ];
  return (
    <div className="about">
      <aside className="about__card">
        <img className="about__photo" src="/abrham-portrait.webp" alt="Abrham Habtu" />
        <div className="about__name">Abrham Habtu</div>
        <div className="about__rule" />
        <dl className="spec">
          {specs.map(([k, v]) => (
            <div className="spec__row" key={k}>
              <dt>{k}</dt><dd>{v}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <article className="about__letter">
        <h1 className="about__head">I’ve run vehicle fleets in the real world.<br /><em>Now I build software for them.</em></h1>

        <p>I’m Abrham — a fleet operations leader and a software engineer, based in Las Vegas. For more than five years I’ve run real vehicle fleets: dispatching drivers, optimizing routes, inspecting vehicles, and keeping a whole operation safe and on time.</p>

        <p>Then I taught myself to build. I’m finishing a master’s in AI software engineering, and I write code to solve the problems I used to solve by hand. What I keep coming back to:</p>

        <ul className="about__list">
          <li><span className="dash">—</span><div><strong>Fleet operations</strong> — six years of dispatch, GPS monitoring, routing and inspections, managing 10+ drivers across Las Vegas.</div></li>
          <li><span className="dash">—</span><div><strong>Software</strong> — Python, Java and JavaScript. I shipped a Tesla VIN analyzer that finds HW4 cars, an AI trading journal, and a native Android app.</div></li>
          <li><span className="dash">—</span><div><strong>Autonomous fleets</strong> — the intersection I’m chasing. Self-driving isn’t only perception; someone has to <em>run</em> the fleet. I’ve done exactly that — now I can code it.</div></li>
          <li><span className="dash">—</span><div><strong>Tesla</strong> — I worked at the Gigafactory, I follow FSD closely, and it’s where I’d most love to build.</div></li>
        </ul>

        <p>I’m looking for a role where operations meet autonomy — fleet management, fleet software, or AV operations. <strong>Tesla first</strong>, and I’m genuinely open to Waymo, Zoox and the rest of the field. Away from the dispatch board, I’m usually digging into whatever shipped in the latest FSD build, or building the next small tool I wish existed.</p>

        <p>Ask the <button className="inlinelink" onClick={() => onAsk("Give me the 30-second version of Abrham.")}>portfolio guide</button> for the short version, or <a className="inlinelink" href={"mailto:" + S.PROFILE.email}>email me</a> about what you’re building.</p>

        <p className="about__signoff">Talk soon,</p>
        <div className="about__sig">Abrham</div>

        <div className="colophon">Design inspired by <a href="https://eliottbaylot.com/" target="_blank" rel="noopener noreferrer">Eliott Baylot</a>, reimagined for autonomous fleets.</div>
      </article>
    </div>
  );
}

export function ResumePanel() {
  return (
    <Panel kicker="Resume" title="Experience">
      <div className="timeline">
        {S.EXPERIENCE.map((x, i) => (
          <div className="tl" key={i}>
            <div className="tl__dot" />
            <div className="tl__body">
              <div className="tl__head">
                <div className="tl__headl"><div className="tl__role">{x.role}</div><div className="tl__org">{x.org} · {x.place}</div></div>
                <div className="tl__dates">{x.dates}</div>
              </div>
              <ul className="tl__points">{x.points.map((p, j) => <li key={j}>{p}</li>)}</ul>
            </div>
          </div>
        ))}
      </div>
      <section className="eduwrap" aria-labelledby="education-title">
        <h2 className="eduwrap__label" id="education-title">Education</h2>
        {S.EDUCATION.map(({ school, degree, dates }) => (
          <div className="edu" key={degree}>
            <div><div className="edu__degree">{degree}</div><div className="edu__school">{school}</div></div>
            <div className="edu__dates">{dates}</div>
          </div>
        ))}
      </section>
      <div className="skillswrap">
        {Object.entries(S.SKILLS).map(([k, arr]) => (
          <div className="skillrow" key={k}>
            <div className="skillrow__label">{k}</div>
            <div className="skillrow__tags">{arr.map(t => <span key={t} className="tag">{t}</span>)}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ContactPanel() {
  return (
    <Panel kicker="Get in touch" title="Let’s talk autonomy">
      <div className="prose"><p>Targeting fleet-autonomy, fleet-management and AV software roles — Tesla first, and open to Waymo, Zoox and others. The fastest way to reach me is email.</p></div>
      <div className="contactgrid">
        <a className="contactcard" href={"mailto:" + S.PROFILE.email}>
          <span className="contactcard__label">Email</span>
          <span className="contactcard__value">{S.PROFILE.email}</span>
        </a>
        <a className="contactcard" href={"tel:" + S.PROFILE.phone.replaceAll("-", "")}>
          <span className="contactcard__label">Phone</span>
          <span className="contactcard__value">{S.PROFILE.phone}</span>
        </a>
      </div>
    </Panel>
  );
}

