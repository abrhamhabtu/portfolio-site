import { ArrowUpRight, Info, Sparkles } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";
import { blockLength } from "../chat/engine";
import type { Block } from "../chat/types";
import { getArtifact } from "../data/artifacts";
import { getProject } from "../data/projects";
import { cx } from "../lib/cx";
import { GitHubIcon } from "./BrandIcons";
import { ArtifactCard, ProjectCard } from "./Cards";

/* ---------------- Inline markdown (bold, code, links) ---------------- */

type Token = { kind: "text" | "bold" | "code"; text: string } | { kind: "link"; text: string; href: string };

export function parseInline(src: string): Token[] {
  const tokens: Token[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) tokens.push({ kind: "text", text: src.slice(last, m.index) });
    if (m[1] !== undefined) tokens.push({ kind: "bold", text: m[1] });
    else if (m[2] !== undefined) tokens.push({ kind: "code", text: m[2] });
    else tokens.push({ kind: "link", text: m[3]!, href: m[4]! });
    last = re.lastIndex;
  }
  if (last < src.length) tokens.push({ kind: "text", text: src.slice(last) });
  return tokens;
}

export function SmartLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  if (href.startsWith("/") && !href.endsWith(".pdf")) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={className} {...(external || href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

/** Renders inline markdown, revealing at most `budget` visible characters. */
function Inline({ text, budget = Infinity }: { text: string; budget?: number }) {
  let left = budget;
  const out: ReactNode[] = [];
  parseInline(text).forEach((t, i) => {
    if (left <= 0) return;
    const visible = t.text.slice(0, Math.max(0, left));
    left -= t.text.length;
    if (t.kind === "bold") out.push(<strong key={i}>{visible}</strong>);
    else if (t.kind === "code") out.push(<code key={i}>{visible}</code>);
    else if (t.kind === "link") out.push(<SmartLink key={i} href={t.href} className="inlinelink">{visible}</SmartLink>);
    else out.push(<Fragment key={i}>{visible}</Fragment>);
  });
  return <>{out}</>;
}

/* ---------------- Blocks ---------------- */

function BlockView({ block, budget }: { block: Block; budget: number }) {
  switch (block.type) {
    case "p":
      return <p><Inline text={block.text} budget={budget} /></p>;
    case "heading":
      return <h3 className="rb-heading"><Inline text={block.text} budget={budget} /></h3>;
    case "list": {
      let left = budget;
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className="rb-list">
          {block.items.map((item, i) => {
            if (left <= 0) return null;
            const b = left;
            left -= item.length;
            return <li key={i}><Inline text={item} budget={b} /></li>;
          })}
        </Tag>
      );
    }
    case "kv":
      return (
        <div className="rb-kv">
          {block.title && <div className="rb-kv__title">{block.title}</div>}
          <dl>
            {block.rows.map(([k, v]) => (
              <div className="rb-kv__row" key={k}>
                <dt>{k}</dt>
                <dd><Inline text={v} /></dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "code":
      return (
        <figure className="rb-code">
          <figcaption>
            <span className="rb-code__lang">{block.lang}</span>
            {block.caption && <span>{block.caption}</span>}
          </figcaption>
          <pre tabIndex={0}><code>{block.code.slice(0, Math.max(0, budget))}</code></pre>
        </figure>
      );
    case "callout":
      return (
        <aside className={cx("rb-callout", `rb-callout--${block.tone}`)}>
          {block.tone === "clay" ? <Sparkles size={15} aria-hidden="true" /> : <Info size={15} aria-hidden="true" />}
          <div>
            {block.title && <div className="rb-callout__title">{block.title}</div>}
            <Inline text={block.text} budget={budget} />
          </div>
        </aside>
      );
    case "links":
      return (
        <div className="rb-links">
          {block.links.map((l) => (
            <SmartLink key={l.href + l.label} href={l.href} className="rb-link">
              {l.href.includes("github.com") && <GitHubIcon size={13} />}
              {l.label}
              <ArrowUpRight size={13} aria-hidden="true" />
            </SmartLink>
          ))}
        </div>
      );
    case "projects":
      return (
        <div className="rb-cards">
          {block.slugs.map((s) => {
            const p = getProject(s);
            return p ? <ProjectCard key={s} project={p} compact /> : null;
          })}
        </div>
      );
    case "artifacts":
      return (
        <div className="rb-cards">
          {block.slugs.map((s) => {
            const a = getArtifact(s);
            return a ? <ArtifactCard key={s} artifact={a} compact /> : null;
          })}
        </div>
      );
  }
}

/** Renders rich reply blocks. With a finite `budget`, only the first `budget` characters are revealed (streaming). */
export function Blocks({ blocks, budget = Infinity }: { blocks: Block[]; budget?: number }) {
  let left = budget;
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    if (left <= 0) break;
    const block = blocks[i]!;
    const len = blockLength(block);
    // Cards and tables appear whole once the stream reaches them.
    out.push(<BlockView key={i} block={block} budget={left} />);
    left -= len;
  }
  return <div className="rich">{out}</div>;
}
