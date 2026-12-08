import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { readJSON, writeJSON } from "../lib/storage";
import { respond, titleFrom } from "./engine";
import { buildSeedThreads } from "./seeds";
import { DEFAULT_CONTEXT, type ChatContext, type ChatThread, type Message } from "./types";

const THREADS_KEY = "chats";
const CONTEXT_KEY = "chat-context";

function isThreadList(v: unknown): v is ChatThread[] {
  return (
    Array.isArray(v) &&
    v.every(
      (t) =>
        t && typeof t === "object" &&
        typeof (t as ChatThread).id === "string" &&
        typeof (t as ChatThread).title === "string" &&
        Array.isArray((t as ChatThread).messages),
    )
  );
}

function isContext(v: unknown): v is ChatContext {
  return !!v && typeof v === "object" && "mode" in v && "model" in v && "effort" in v;
}

function newId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID().slice(0, 12);
  } catch {
    /* fall through */
  }
  return Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

export interface ChatStore {
  threads: ChatThread[];
  context: ChatContext;
  setContext: (patch: Partial<ChatContext>) => void;
  /** Message ids currently streaming (session-only). */
  streaming: ReadonlySet<string>;
  finishStreaming: (id: string) => void;
  getThread: (id: string) => ChatThread | undefined;
  createThread: (prompt: string) => string;
  send: (threadId: string, prompt: string) => void;
  toggleStar: (id: string) => void;
  rename: (id: string, title: string) => void;
  remove: (id: string) => ChatThread | undefined;
  restore: (thread: ChatThread) => void;
  hydrated: boolean;
}

const Ctx = createContext<ChatStore | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<ChatThread[]>(() => buildSeedThreads());
  const [context, setCtx] = useState<ChatContext>(DEFAULT_CONTEXT);
  const [streaming, setStreaming] = useState<ReadonlySet<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);
  const threadsRef = useRef(threads);
  threadsRef.current = threads;
  const contextRef = useRef(context);
  contextRef.current = context;

  // Load persisted state after hydration (server + first client render use seeds).
  useEffect(() => {
    const stored = readJSON<ChatThread[] | null>(THREADS_KEY, null, (v): v is ChatThread[] | null => v === null || isThreadList(v));
    if (stored) setThreads(stored);
    setCtx(readJSON<ChatContext>(CONTEXT_KEY, DEFAULT_CONTEXT, isContext));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJSON(THREADS_KEY, threads);
  }, [threads, hydrated]);
  useEffect(() => {
    if (hydrated) writeJSON(CONTEXT_KEY, context);
  }, [context, hydrated]);

  const setContext = useCallback((patch: Partial<ChatContext>) => setCtx((c) => ({ ...c, ...patch })), []);

  const answer = useCallback((prompt: string): Message[] => {
    const now = Date.now();
    const assistantId = newId();
    setStreaming((s) => new Set(s).add(assistantId));
    return [
      { id: newId(), role: "user", text: prompt, at: now },
      { id: assistantId, role: "assistant", reply: respond(prompt, contextRef.current), at: now + 1 },
    ];
  }, []);

  const createThread = useCallback(
    (prompt: string) => {
      const id = newId();
      const now = Date.now();
      const thread: ChatThread = { id, title: titleFrom(prompt), starred: false, createdAt: now, updatedAt: now, messages: answer(prompt) };
      setThreads((ts) => [thread, ...ts]);
      return id;
    },
    [answer],
  );

  const send = useCallback(
    (threadId: string, prompt: string) => {
      const msgs = answer(prompt);
      setThreads((ts) => ts.map((t) => (t.id === threadId ? { ...t, updatedAt: Date.now(), messages: [...t.messages, ...msgs] } : t)));
    },
    [answer],
  );

  const toggleStar = useCallback((id: string) => setThreads((ts) => ts.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t))), []);
  const rename = useCallback((id: string, title: string) => {
    const clean = title.replace(/\s+/g, " ").trim().slice(0, 80);
    if (!clean) return;
    setThreads((ts) => ts.map((t) => (t.id === id ? { ...t, title: clean } : t)));
  }, []);
  const remove = useCallback((id: string) => {
    const found = threadsRef.current.find((t) => t.id === id);
    setThreads((ts) => ts.filter((t) => t.id !== id));
    return found;
  }, []);
  const restore = useCallback((thread: ChatThread) => {
    setThreads((ts) => (ts.some((t) => t.id === thread.id) ? ts : [...ts, thread].sort((a, b) => b.updatedAt - a.updatedAt)));
  }, []);
  const finishStreaming = useCallback((id: string) => {
    setStreaming((s) => {
      if (!s.has(id)) return s;
      const next = new Set(s);
      next.delete(id);
      return next;
    });
  }, []);
  const getThread = useCallback((id: string) => threads.find((t) => t.id === id), [threads]);

  const value = useMemo<ChatStore>(
    () => ({ threads, context, setContext, streaming, finishStreaming, getThread, createThread, send, toggleStar, rename, remove, restore, hydrated }),
    [threads, context, setContext, streaming, finishStreaming, getThread, createThread, send, toggleStar, rename, remove, restore, hydrated],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChats(): ChatStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useChats must be used inside <ChatProvider>");
  return v;
}

export function sortByRecent(threads: ChatThread[]): ChatThread[] {
  return [...threads].sort((a, b) => b.updatedAt - a.updatedAt);
}
