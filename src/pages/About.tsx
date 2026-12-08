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
          I’m Abrham — a fleet operations leader and software engineer based in Las Vegas. For the past several years
          I’ve been on the operational side of mobility: dispatching luxury vehicles across the Strip, running a
          party-bus and limousine fleet with 10+ drivers, conducting pre-shift safety inspections, and writing the shift
          reports that keep a real-world fleet moving.
        </p>

        <p>
          Before Las Vegas fleet management, I spent two years on the line at Tesla’s Gigafactory in Reno, advancing
          from Production Associate to Lead Production Associate inside my first year. Between running shifts and
          completing thousands of rideshare trips across Las Vegas (with a 4.99★ rating), I worked closely with
          scheduling, vehicle readiness, live GPS routing, and safety compliance every day — and wanted to build
          software for the operations work I had been doing by hand.
        </p>

        <p>
          So I went back to school to learn how to build the tools myself. I earned my B.S. in Software Engineering at
          Western Governors University in 2025 and am now completing my M.S. in AI Software Engineering (expected 2027),
          alongside certifications in AWS Cloud Practitioner, ITIL v4, and a CDL Class B with passenger endorsement. Along
          the way I’ve shipped a Manifest V3 Chrome extension for decoding Tesla VINs and surfacing HW4 inventory, an
          AI-powered trading journal (TradePilot) built during the world’s largest AI hackathon, and a native Android
          trip planner (VacayMate).
        </p>

        <p>
          Now I’m aiming for the intersection where those two halves belong together: autonomous vehicle operations,
          fleet management, and fleet software — Tesla first, and open to Waymo, Zoox, and any team putting real
          autonomous vehicles on public roads.
        </p>

        <p>
          If you want the fast version, ask the{" "}
          <button
            type="button"
            className="inlinelink"
            onClick={() => navigate(`/chats/${createThread("Give me the 30-second version of Abrham.")}`)}
          >
            portfolio guide
          </button>
          , test-drive the{" "}
          <Link to="/artifacts/vegas-fleet-dispatch" className="inlinelink">
            Las Vegas dispatch simulator
          </Link>
          , or reach out directly. I’d love to hear what your team is building.
        </p>

        <div className="about__sign" aria-label="Signed, Abrham">
          — Abrham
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
          </a>{" "}
          — rebuilt from scratch in React, TypeScript, and static prerendering for Abrham’s fleet &amp; autonomy work.
        </footer>
      </div>
    </article>
  );
}
