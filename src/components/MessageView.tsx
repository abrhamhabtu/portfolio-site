import { useEffect, useRef, useState } from "react";
import { EFFORT_LABELS, replyLength } from "../chat/engine";
import type { AssistantMessage, EffortId, UserMessage } from "../chat/types";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { Blocks } from "./Blocks";
import { Starburst } from "./Starburst";

export function UserBubble({ message }: { message: UserMessage }) {
  return (
    <div className="msg msg--user">
      <div className="msg__bubble">{message.text}</div>
    </div>
  );
}

function useStream(total: number, active: boolean, speed: number, onDone: () => void): { count: number; thinking: boolean } {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(active ? 0 : Infinity);
  const [thinking, setThinking] = useState(active);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setThinking(false);
      setCount(Infinity);
      done.current();
      return;
    }
    let raf = 0;
    let n = 0;
    const start = window.setTimeout(() => {
      setThinking(false);
      const tick = () => {
        n += speed;
        if (n >= total) {
          setCount(Infinity);
          done.current();
          return;
        }
        setCount(n);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 420);
    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
    };
    // Only (re)start when the message starts streaming.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduced]);

  return { count, thinking };
}

export function AssistantBubble({
  message,
  streaming,
  effort,
  onDone,
  onProgress,
}: {
  message: AssistantMessage;
  streaming: boolean;
  effort: EffortId;
  onDone: () => void;
  onProgress?: () => void;
}) {
  const total = replyLength(message.reply);
  const { count, thinking } = useStream(total, streaming, EFFORT_LABELS[effort].charsPerTick, onDone);
  useEffect(() => {
    if (streaming) onProgress?.();
  }, [count, streaming, onProgress]);
  return (
    <div className="msg msg--assistant" aria-busy={streaming || undefined}>
      <span className="msg__avatar" aria-hidden="true">
        <Starburst size={18} spin={streaming} />
      </span>
      <div className="msg__body">
        <span className="sr-only">Portfolio guide:</span>
        {thinking ? <div className="thinking">Reading Abrham’s resume…</div> : <Blocks blocks={message.reply.blocks} budget={count} />}
      </div>
    </div>
  );
}
