import { ArrowUpRight, Coffee, GitPullRequest, Plus, Terminal, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { cx } from "../../lib/cx";

type AgentKind = "claude-code" | "antigravity" | "codex" | "grok";

interface AgentSpec {
  id: AgentKind;
  name: string;
  short: string;
  color: string;
  command: string;
}

const AGENTS: AgentSpec[] = [
  { id: "claude-code", name: "Claude Code", short: "CC", color: "#c45d36", command: "claude --worktree" },
  { id: "antigravity", name: "Antigravity", short: "AG", color: "#5b6ee1", command: "agy orchestrate" },
  { id: "codex", name: "Codex / Sol", short: "CX", color: "#10a37f", command: "codex review --ro" },
  { id: "grok", name: "GrokBot", short: "GK", color: "#d97706", command: "grok trace --fast" },
];

interface Issue {
  id: string;
  title: string;
  repo: string;
  status: "queued" | "in-progress" | "merged";
  assignedDesk?: number;
}

interface Desk {
  id: number;
  label: string;
  agent: AgentKind | null;
  issueId: string | null;
  progress: number;
  log: string;
}

const INITIAL_ISSUES: Issue[] = [
  { id: "#41", title: "Add F1 Strip Closure detour to Vegas dispatch sim", repo: "party-bus-ops-dashboard", status: "in-progress", assignedDesk: 1 },
  { id: "#42", title: "Audit CSP headers & PDF frame-ancestors policy", repo: "portfolio-site", status: "in-progress", assignedDesk: 2 },
  { id: "#43", title: "Validate ISO 3779 check digit on HW4 VIN listings", repo: "tesla-inventory-analyzer", status: "queued" },
  { id: "#44", title: "Wire Cloudflare comment-to-DM webhook router", repo: "relay-manychat-clone", status: "queued" },
  { id: "#45", title: "Check 5.6m rail clearance in 3D Strip elevation pass", repo: "vegas-google-maps-api", status: "queued" },
];

const INITIAL_DESKS: Desk[] = [
  { id: 1, label: "Desk 01 · North Window", agent: "claude-code", issueId: "#41", progress: 42, log: "$ claude --worktree · patching F1 Strip corridor detour..." },
  { id: 2, label: "Desk 02 · Center Island", agent: "codex", issueId: "#42", progress: 65, log: "$ codex review --ro · verifying CSP frame-ancestors..." },
  { id: 3, label: "Desk 03 · East Wall", agent: "antigravity", issueId: null, progress: 0, log: "Idle — click an issue on the cork board to dispatch." },
  { id: 4, label: "Desk 04 · Coffee Corner", agent: null, issueId: null, progress: 0, log: "Empty desk — click to hire a worker." },
];

export default function AgentOfficeFloor() {
  const [desks, setDesks] = useState<Desk[]>(INITIAL_DESKS);
  const [issues, setIssues] = useState<Issue[]>(INITIAL_ISSUES);
  const [selectedDesk, setSelectedDesk] = useState<number>(1);
  const [hirePick, setHirePick] = useState<AgentKind>("claude-code");
  const [coffeeBuzz, setCoffeeBuzz] = useState<number>(0);
  const [feed, setFeed] = useState<string[]>([
    "Floor loaded: abrhamhabtu/agent-office (Floor 2 · Autonomy Wing)",
    "Claude Code seated at Desk 01 · working on #41",
    "Codex / Sol seated at Desk 02 · reviewing #42",
  ]);

  const pushLog = (line: string) => setFeed((f) => [line, ...f].slice(0, 8));

  // Tick desk progress & coffee buzz decay
  useEffect(() => {
    const id = window.setInterval(() => {
      setCoffeeBuzz((b) => Math.max(0, b - 4));
      setDesks((prev) =>
        prev.map((d) => {
          if (!d.agent || !d.issueId) return d;
          const speed = coffeeBuzz > 0 ? 14 : 7;
          const nextProg = d.progress + speed;
          if (nextProg >= 100) {
            const doneIssue = d.issueId;
            setIssues((is) => is.map((x) => (x.id === doneIssue ? { ...x, status: "merged", assignedDesk: undefined } : x)));
            const spec = AGENTS.find((a) => a.id === d.agent)!;
            pushLog(`✓ ${spec.name} merged PR for ${doneIssue} from Desk 0${d.id}`);
            return { ...d, issueId: null, progress: 0, log: `PR merged for ${doneIssue} ✓ — ready for next task.` };
          }
          return { ...d, progress: nextProg };
        }),
      );
    }, 850);
    return () => window.clearInterval(id);
  }, [coffeeBuzz]);

  const hireAtDesk = (deskId: number, kind: AgentKind) => {
    const spec = AGENTS.find((a) => a.id === kind)!;
    setDesks((prev) =>
      prev.map((d) =>
        d.id === deskId
          ? { ...d, agent: kind, progress: 0, log: `$ ${spec.command} · connected and awaiting issue...` }
          : d,
      ),
    );
    setSelectedDesk(deskId);
    pushLog(`+ Seated ${spec.name} at Desk 0${deskId}`);
  };

  const vacateDesk = (deskId: number) => {
    const cur = desks.find((d) => d.id === deskId);
    if (cur?.issueId) {
      setIssues((is) => is.map((x) => (x.id === cur.issueId ? { ...x, status: "queued", assignedDesk: undefined } : x)));
    }
    setDesks((prev) => prev.map((d) => (d.id === deskId ? { ...d, agent: null, issueId: null, progress: 0, log: "Empty desk — click to hire a worker." } : d)));
  };

  const assignIssue = (issue: Issue) => {
    if (issue.status !== "queued") return;
    const target =
      desks.find((d) => d.id === selectedDesk && d.agent && !d.issueId) ??
      desks.find((d) => d.agent && !d.issueId);
    if (!target) {
      pushLog("! All seated agents are busy — hire at an empty desk or wait for a PR.");
      return;
    }
    const spec = AGENTS.find((a) => a.id === target.agent)!;
    setIssues((is) => is.map((x) => (x.id === issue.id ? { ...x, status: "in-progress", assignedDesk: target.id } : x)));
    setDesks((prev) =>
      prev.map((d) =>
        d.id === target.id
          ? { ...d, issueId: issue.id, progress: 12, log: `$ ${spec.command} --issue ${issue.id} · "${issue.title}"` }
          : d,
      ),
    );
    pushLog(`→ Assigned ${issue.id} to ${spec.name} (Desk 0${target.id})`);
  };

  const activeDesk = desks.find((d) => d.id === selectedDesk) ?? desks[0]!;
  const mergedCount = issues.filter((i) => i.status === "merged").length;

  return (
    <div className="office">
      <div className="office__bar">
        <div className="office__floor-pill">
          <span className="dot dot--onTrip" aria-hidden="true" />
          <strong>Floor 02 · abrhamhabtu/agent-office</strong>
          <span>· {desks.filter((d) => d.agent).length}/4 desks active · {mergedCount}/{issues.length} PRs merged</span>
        </div>
        <div className="btnrow">
          <button
            type="button"
            className={cx("btn btn--sm", coffeeBuzz > 0 ? "btn--primary" : "btn--ghost")}
            onClick={() => {
              setCoffeeBuzz(100);
              pushLog("☕ Espresso poured in kitchen — 2× agent velocity active!");
            }}
          >
            <Coffee size={14} aria-hidden="true" />
            {coffeeBuzz > 0 ? `Coffee buzz (${coffeeBuzz}%)` : "Hit coffee machine (2×)"}
          </button>
          <a className="btn btn--ghost btn--sm" href="https://github.com/abrhamhabtu/agent-office" target="_blank" rel="noopener noreferrer">
            GitHub repo <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="office__grid">
        <div className="office__floor">
          <div className="office__desks">
            {desks.map((desk) => {
              const spec = desk.agent ? AGENTS.find((a) => a.id === desk.agent) : null;
              return (
                <div
                  key={desk.id}
                  className={cx("desk", selectedDesk === desk.id && "is-selected", !spec && "is-empty")}
                  onClick={() => setSelectedDesk(desk.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedDesk(desk.id);
                    }
                  }}
                >
                  <div className="desk__top">
                    <span className="desk__label">{desk.label}</span>
                    {spec ? (
                      <span className="desk__badge" style={{ background: spec.color }}>
                        {spec.name}
                      </span>
                    ) : (
                      <span className="desk__badge desk__badge--empty">Open desk</span>
                    )}
                  </div>
                  <div className="desk__monitor">
                    <Terminal size={13} aria-hidden="true" />
                    <span>{desk.log}</span>
                  </div>
                  {desk.issueId && (
                    <div className="desk__prog">
                      <span style={{ width: `${desk.progress}%`, background: spec?.color ?? "var(--accent)" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="office__hire">
            <span className="office__hire-label">
              {activeDesk.agent ? `Manage ${activeDesk.label}:` : `Seat a worker at ${activeDesk.label}:`}
            </span>
            <div className="btnrow">
              {AGENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={cx("btn btn--sm", hirePick === a.id && !activeDesk.agent ? "btn--primary" : "btn--ghost")}
                  onClick={() => {
                    setHirePick(a.id);
                    hireAtDesk(activeDesk.id, a.id);
                  }}
                >
                  <Plus size={12} aria-hidden="true" /> {a.name}
                </button>
              ))}
              {activeDesk.agent && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => vacateDesk(activeDesk.id)}>
                  <Trash2 size={12} aria-hidden="true" /> Vacate
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="office__side">
          <section className="sim__panel">
            <h3>GitHub Cork Board (click queued issue to dispatch)</h3>
            <ul className="cork-list">
              {issues.map((issue) => (
                <li key={issue.id} className={cx("cork-item", `cork-item--${issue.status}`)}>
                  <button
                    type="button"
                    disabled={issue.status !== "queued"}
                    className="cork-item__btn"
                    onClick={() => assignIssue(issue)}
                  >
                    <div className="cork-item__head">
                      <span className="mono-inline">{issue.id}</span>
                      <span className="cork-item__repo">{issue.repo}</span>
                      <span className="cork-item__status">
                        {issue.status === "merged" && <GitPullRequest size={12} aria-hidden="true" />}
                        {issue.status}
                      </span>
                    </div>
                    <div className="cork-item__title">{issue.title}</div>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="sim__panel">
            <h3>Live Floor Feed</h3>
            <ul className="feed-list">
              {feed.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
