import { MessageSquare, Plus, Search, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { sortByRecent, useChats } from "../chat/store";
import type { ChatThread } from "../chat/types";
import { RenameInput, ThreadMenu, useThreadActions } from "../components/ThreadActions";
import { cx } from "../lib/cx";

const DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function snippet(t: ChatThread): string {
  const first = t.messages.find((m) => m.role === "user");
  return first && first.role === "user" ? first.text : "";
}

function Row({ thread }: { thread: ChatThread }) {
  const [renaming, setRenaming] = useState(false);
  const actions = useThreadActions();
  return (
    <li className="chatrow">
      <MessageSquare size={16} className="chatrow__icon" aria-hidden="true" />
      <div className="chatrow__main">
        {renaming ? (
          <RenameInput thread={thread} onDone={() => setRenaming(false)} />
        ) : (
          <Link to={`/chats/${thread.id}`} className="chatrow__title">
            {thread.title}
          </Link>
        )}
        <p className="chatrow__snippet">{snippet(thread)}</p>
      </div>
      <time className="chatrow__date" dateTime={new Date(thread.updatedAt).toISOString()}>
        {DATE.format(thread.updatedAt)}
      </time>
      <button
        type="button"
        className={cx("iconbtn", "chatrow__star", thread.starred && "is-starred")}
        aria-pressed={thread.starred}
        aria-label={thread.starred ? `Unstar “${thread.title}”` : `Star “${thread.title}”`}
        onClick={() => actions.star(thread)}
      >
        <Star size={16} aria-hidden="true" />
      </button>
      <ThreadMenu thread={thread} onRename={() => setRenaming(true)} className="iconbtn" />
    </li>
  );
}

export default function Chats() {
  const { threads } = useChats();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "starred">("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortByRecent(threads).filter((t) => {
      if (filter === "starred" && !t.starred) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.messages.some((m) => (m.role === "user" ? m.text : JSON.stringify(m.reply.blocks)).toLowerCase().includes(q));
    });
  }, [threads, query, filter]);

  return (
    <div className="page page--narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow">Chats</p>
          <h1 className="display display--sm">Conversations with the portfolio guide</h1>
          <p className="lede">Five seeded case studies, plus anything you ask. Saved in this browser only.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => navigate("/", { state: { focusComposer: Date.now() } })}>
          <Plus size={16} aria-hidden="true" /> New chat
        </button>
      </header>

      <div className="toolbar">
        <label className="search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search chats</span>
          <input type="search" placeholder="Search your chats…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="tabs" role="tablist" aria-label="Filter chats">
          {(["all", "starred"] as const).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} className={cx("tab", filter === f && "is-on")} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : "Starred"}
            </button>
          ))}
        </div>
      </div>

      <p className="count" aria-live="polite">
        {results.length} {results.length === 1 ? "chat" : "chats"}
        {query.trim() ? ` matching “${query.trim()}”` : ""}
      </p>
      {results.length ? (
        <ul className="chatlist">
          {results.map((t) => (
            <Row key={t.id} thread={t} />
          ))}
        </ul>
      ) : (
        <div className="empty empty--inline">
          <p>No chats found.</p>
          <Link to="/" className="btn btn--ghost">Start a new one</Link>
        </div>
      )}
    </div>
  );
}
