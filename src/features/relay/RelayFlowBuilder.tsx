import { ArrowDown, ArrowUpRight, CheckCircle2, Play, Send } from "lucide-react";
import { useState } from "react";
import { cx } from "../../lib/cx";

type TriggerKind = "comment" | "story" | "dm";

interface FlowResult {
  matched: boolean;
  steps: string[];
  dmReply: string;
  tagApplied: string | null;
}

function evaluateFlow(trigger: TriggerKind, keyword: string, message: string, followGate: boolean, isFollower: boolean): FlowResult {
  const kw = keyword.trim().toLowerCase();
  const matched = !kw || message.toLowerCase().includes(kw);
  if (!matched) {
    return {
      matched: false,
      steps: [
        `1. Webhook received (${trigger}) on Cloudflare Worker edge`,
        `2. Keyword filter "${keyword}" did not match "${message}" — flow skipped.`,
      ],
      dmReply: "",
      tagApplied: null,
    };
  }
  const steps = [
    `1. Webhook received (${trigger}) on Cloudflare Worker edge (~12ms)`,
    `2. Keyword match "${keyword || "*"}" passed`,
  ];
  if (followGate && !isFollower) {
    steps.push("3. Branch: Not following yet → send friendly follow-first prompt");
    return {
      matched: true,
      steps,
      dmReply: "Hey! Tap Follow first and reply READY — I’ll send over the link right away.",
      tagApplied: "lead:pending-follow",
    };
  }
  steps.push(followGate ? "3. Branch: Follower verified ✓ → deliver instant DM payload" : "3. Direct branch → deliver instant DM payload");
  steps.push("4. Logged conversion & thread in self-hosted D1 inbox");
  return {
    matched: true,
    steps,
    dmReply: "Just sent it! Here’s the direct link + walkthrough. Reply if you want to test it on your own Cloudflare account.",
    tagApplied: `triggered:${trigger}`,
  };
}

export default function RelayFlowBuilder() {
  const [trigger, setTrigger] = useState<TriggerKind>("comment");
  const [keyword, setKeyword] = useState("FLEET");
  const [followGate, setFollowGate] = useState(true);
  const [isFollower, setIsFollower] = useState(true);
  const [incoming, setIncoming] = useState("Drop the FLEET link!");
  const [result, setResult] = useState<FlowResult>(() => evaluateFlow("comment", "FLEET", "Drop the FLEET link!", true, true));

  const run = (e?: React.FormEvent) => {
    e?.preventDefault();
    setResult(evaluateFlow(trigger, keyword, incoming, followGate, isFollower));
  };

  return (
    <div className="relay">
      <div className="relay__bar">
        <span className="mono-inline">Cloudflare Worker Edge · Self-hosted DM Flow</span>
        <a className="btn btn--ghost btn--sm" href="https://github.com/abrhamhabtu/relay-manychat-clone" target="_blank" rel="noopener noreferrer">
          github.com/abrhamhabtu/relay-manychat-clone <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>

      <div className="relay__grid">
        <div className="relay__nodes">
          <div className="flow-node is-lit">
            <span className="flow-node__kind">1 · TRIGGER</span>
            <div className="seg seg--xs" role="radiogroup" aria-label="Trigger type">
              {(["comment", "story", "dm"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={trigger === t}
                  className={cx("seg__btn", trigger === t && "is-on")}
                  onClick={() => {
                    setTrigger(t);
                    setResult(evaluateFlow(t, keyword, incoming, followGate, isFollower));
                  }}
                >
                  {t === "comment" ? "Post Comment" : t === "story" ? "Story Reply" : "DM Keyword"}
                </button>
              ))}
            </div>
            <label className="field">
              <span className="field__label">Match keyword</span>
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </label>
          </div>

          <ArrowDown size={16} className="flow-arrow" aria-hidden="true" />

          <div className={cx("flow-node", result.matched && "is-lit")}>
            <span className="flow-node__kind">2 · CONDITION</span>
            <label className="relay__check">
              <input type="checkbox" checked={followGate} onChange={(e) => setFollowGate(e.target.checked)} />
              <span>Require follower check before sending resource link</span>
            </label>
            {followGate && (
              <label className="relay__check">
                <input type="checkbox" checked={isFollower} onChange={(e) => setIsFollower(e.target.checked)} />
                <span>Simulate test user as existing follower</span>
              </label>
            )}
          </div>

          <ArrowDown size={16} className="flow-arrow" aria-hidden="true" />

          <div className={cx("flow-node", result.matched && "is-lit")}>
            <span className="flow-node__kind">3 · ACTION</span>
            <p className="relay__action-copy">
              Send instant DM via Meta Graph API + store thread in D1 Inbox + tag contact{" "}
              <code className="mono-inline">{result.tagApplied ?? "skipped"}</code>.
            </p>
          </div>
        </div>

        <div className="relay__sim">
          <form className="sim__panel" onSubmit={run}>
            <h3>Fire a test Instagram event</h3>
            <div className="relay__input-row">
              <input
                type="text"
                aria-label="Test user message"
                value={incoming}
                onChange={(e) => setIncoming(e.target.value)}
                placeholder="Type a comment or DM..."
              />
              <button type="submit" className="btn btn--primary btn--sm">
                <Play size={13} aria-hidden="true" /> Test flow
              </button>
            </div>
          </form>

          <section className="sim__panel">
            <h3>Simulated DM Inbox</h3>
            <div className="dm-thread">
              <div className="dm-msg dm-msg--in">
                <span className="dm-msg__who">@visitor ({trigger})</span>
                <p>{incoming}</p>
              </div>
              {result.matched ? (
                <div className="dm-msg dm-msg--out">
                  <span className="dm-msg__who"><Send size={11} aria-hidden="true" /> Relay Bot · auto-reply</span>
                  <p>{result.dmReply}</p>
                </div>
              ) : (
                <p className="dm-skip">No auto-reply fired (keyword did not match).</p>
              )}
            </div>
          </section>

          <section className="sim__panel">
            <h3>Edge Execution Trace</h3>
            <ul className="trace-list">
              {result.steps.map((s) => (
                <li key={s}><CheckCircle2 size={13} aria-hidden="true" /> {s}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
