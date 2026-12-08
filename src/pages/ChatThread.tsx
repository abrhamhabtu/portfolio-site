import { MoreHorizontal, Star } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useChats } from "../chat/store";
import { Composer } from "../components/Composer";
import { AssistantBubble, UserBubble } from "../components/MessageView";
import { RenameInput, ThreadMenu, useThreadActions } from "../components/ThreadActions";
import { cx } from "../lib/cx";

export default function ChatThreadPage() {
  const { id = "" } = useParams();
  const store = useChats();
  const thread = store.getThread(id);
  const navigate = useNavigate();
  const actions = useThreadActions();
  const [renaming, setRenaming] = useState(false);
  const [announce, setAnnounce] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);

  const scrollToEnd = useCallback(() => {
    const el = scroller.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    pinned.current = true;
    scrollToEnd();
  }, [thread?.messages.length, scrollToEnd]);

  if (!thread) {
    return (
      <div className="page page--narrow page--center">
        {store.hydrated ? (
          <div className="empty">
            <h1 className="display display--sm">Chat not found</h1>
            <p className="lede">It may have been deleted, or it lives in another browser.</p>
            <div className="btnrow">
              <Link className="btn btn--primary" to="/">Start a new chat</Link>
              <Link className="btn btn--ghost" to="/chats">All chats</Link>
            </div>
          </div>
        ) : (
          <div className="thinking">Loading chat…</div>
        )}
      </div>
    );
  }

  const lastAssistant = [...thread.messages].reverse().find((m) => m.role === "assistant");
  const anyStreaming = thread.messages.some((m) => store.streaming.has(m.id));

  return (
    <div className="page page--chat">
      <header className="chat-head">
        {renaming ? (
          <RenameInput thread={thread} onDone={() => setRenaming(false)} className="rename-input rename-input--title" />
        ) : (
          <h1 className="chat-head__title">
            <button type="button" className="chat-head__rename" onClick={() => setRenaming(true)} title="Rename chat">
              {thread.title}
            </button>
          </h1>
        )}
        <div className="chat-head__actions">
          <button
            type="button"
            className={cx("iconbtn", thread.starred && "is-starred")}
            aria-pressed={thread.starred}
            aria-label={thread.starred ? "Unstar chat" : "Star chat"}
            onClick={() => actions.star(thread)}
          >
            <Star size={17} aria-hidden="true" />
          </button>
          <ThreadMenu thread={thread} onRename={() => setRenaming(true)} className="iconbtn" />
          <span className="sr-only"><MoreHorizontal /></span>
        </div>
      </header>

      <div
        className="chat-scroll"
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
      >
        <div className="chat-log" role="log" aria-label="Conversation" aria-busy={anyStreaming || undefined}>
          {thread.messages.map((m) =>
            m.role === "user" ? (
              <UserBubble key={m.id} message={m} />
            ) : (
              <AssistantBubble
                key={m.id}
                message={m}
                streaming={store.streaming.has(m.id)}
                effort={store.context.effort}
                onProgress={scrollToEnd}
                onDone={() => {
                  store.finishStreaming(m.id);
                  setAnnounce("The portfolio guide replied.");
                }}
              />
            ),
          )}
          {lastAssistant && lastAssistant.role === "assistant" && !anyStreaming && lastAssistant.reply.suggestions.length > 0 && (
            <div className="suggestions" aria-label="Suggested follow-ups">
              {lastAssistant.reply.suggestions.map((s) => (
                <button key={s} type="button" className="suggestion" onClick={() => store.send(thread.id, s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{announce}</p>

      <div className="chat-dock">
        <Composer compact onSend={(q) => store.send(thread.id, q)} />
        <p className="chat-dock__hint">
          Deterministic answers from Abrham’s resume ·{" "}
          <button type="button" className="linkbtn" onClick={() => navigate("/", { state: { focusComposer: Date.now() } })}>
            New chat
          </button>
        </p>
      </div>
    </div>
  );
}
