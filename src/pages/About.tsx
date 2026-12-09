import { ArrowUpRight, FileText, Mail, MessageSquare } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useChats } from "../chat/store";
import { useUi } from "../components/UiProvider";
import { EDUCATION, PROFILE } from "../data/profile";

const META_ROWS = [
  { label: "ROLE", value: PROFILE.title },
  { label: "BASED", value: PROFILE.location },
  { label: "FOCUS", value: "Autonomous vehicle & fleet operations" },
  { label: "STUDYING", value: `${EDUCATION[0]!.degree}, WGU` },
  { label: "WRITTEN", value: "December 2026" },
] as const;

export default function About() {
  const { createThread } = useChats();
  const { setContactOpen } = useUi();
  const navigate = useNavigate();

  return (
    <article className="page page--narrow about">
      <header className="about__top">
        <div className="about__photo-wrap">
          <img
            className="about__photo"
            src="/abrham-cutout.png"
            alt="Abrham Habtu"
            width={394}
            height={435}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="about__intro">
          <p className="eyebrow">About</p>
          <h1 className="display display--sm">{PROFILE.name}</h1>
          <dl className="meta-grid">
            {META_ROWS.map((row) => (
              <div key={row.label} className="meta-grid__item">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="about__letter">
        <p className="about__lead">
          AI speaks for me across this site.
          <br />
          <em>Here, I speak for myself.</em>
        </p>

        <p>
          I’m Abrham, a fleet operations leader and software engineer based in Las Vegas. For the last few years I’ve
          been right in the middle of real-world fleet ops: dispatching luxury vehicles on the Strip, leading a team of
          10+ drivers across party buses and limos, running pre-shift inspections, and keeping vehicles ready through
          long 8 to 10 hour shifts.
        </p>

        <p>
          Before that, I spent two years on the production floor at Tesla’s Gigafactory in Reno, moving up from
          Production Associate to Lead within my first year. Between managing fleets and putting thousands of miles on
          Las Vegas streets, you learn how traffic actually moves here. Strip closures, airport waves, late-night
          bottlenecks, and sudden route changes teach you things you only see from the ground. After enough shifts
          handling dispatch, readiness, and GPS routing by hand, I wanted to build the software for it myself.
        </p>

        <p>
          So I went back to school and started shipping. I finished my B.S. in Software Engineering at Western
          Governors University in 2025 and I’m now working through my M.S. in AI Software Engineering (expected 2027),
          along with my AWS Cloud Practitioner, ITIL v4, and a CDL Class B with passenger endorsement. Outside of work,
          I build tools for problems I actually care about: a Chrome extension that decodes Tesla VINs to spot HW4
          builds, an AI trading journal called TradePilot, a native Android trip planner called VacayMate, and live
          fleet and agent workflows you can test right here on this site.
        </p>

        <p>
          Now I want to bring both sides together on a team putting autonomous vehicles on real roads. Tesla is top of
          my list, and I’m just as excited about Waymo, Zoox, or any crew solving AV fleet operations and the software
          behind it.
        </p>

        <p>
          If you want the quick version, ask the{" "}
          <button
            type="button"
            className="inlinelink"
            onClick={() => navigate(`/chats/${createThread("Give me the 30-second version of Abrham.")}`)}
          >
            portfolio guide
          </button>
          , try out the{" "}
          <Link to="/artifacts/vegas-fleet-dispatch" className="inlinelink">
            Las Vegas dispatch simulator
          </Link>
          , or just reach out directly. Always down to talk about what you’re building.
        </p>

        <div className="about__sign" aria-label="Signed, Abrham">
          Abrham
        </div>

        <div className="btnrow">
          <button type="button" className="btn btn--primary" onClick={() => setContactOpen(true)}>
            <Mail size={15} aria-hidden="true" /> Get in touch
          </button>
          <Link to="/resume" className="btn btn--ghost">
            <FileText size={15} aria-hidden="true" /> Read resume
          </Link>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => navigate(`/chats/${createThread("Why is Abrham a strong fit for autonomous vehicles?")}`)}
          >
            <MessageSquare size={15} aria-hidden="true" /> Ask about AV fit
          </button>
        </div>

        <footer className="about__credit">
          Interface concept inspired by{" "}
          <a href="https://eliottbaylot.com/" target="_blank" rel="noopener noreferrer" className="inlinelink">
            Eliott Baylot <ArrowUpRight size={12} aria-hidden="true" />
          </a>
          . Rebuilt from scratch in React, TypeScript, and static prerendering for Abrham’s fleet &amp; autonomy work.
        </footer>
      </div>
    </article>
  );
}
