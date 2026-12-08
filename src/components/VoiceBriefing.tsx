import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { cx } from "../lib/cx";
import { Dialog } from "./Dialog";
import { useUi } from "./UiProvider";

/** The spoken brief — every line is drawn from the resume and the About letter. */
export const VOICE_SCRIPT = [
  "Hi, this is the thirty-second brief on Abrham Habtu.",
  "Abrham is a fleet operations leader and software engineer, based in Las Vegas.",
  "Today he manages daily operations for a luxury fleet at Discreet Transportation: scheduling, vehicle readiness and real-time dispatch.",
  "Before that he ran a party-bus and limousine fleet with more than ten drivers, and he was promoted to Lead Production Associate at Tesla’s Gigafactory.",
  "He ships software too: a Tesla VIN-decoding Chrome extension, an AI trading journal called TradePilot, and a native Android app.",
  "He is completing a master’s in AI software engineering, and he holds a CDL Class B with passenger endorsement.",
  "He’s looking for a role where operations meet autonomy. Tesla first, and open to Waymo, Zoox and the rest of the field.",
];

type Phase = "idle" | "playing" | "paused" | "done";

function hasSpeech(): boolean {
  try {
    return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  } catch {
    return false;
  }
}

/** A short synthesized "launch control" chime — generated locally with Web Audio, nothing is fetched. */
function playChime(): boolean {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    const ctx = new AC();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.09);
      gain.gain.linearRampToValueAtTime(0.12, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.65);
    });
    window.setTimeout(() => void ctx.close(), 1200);
    return true;
  } catch {
    return false;
  }
}

export function VoiceBriefing() {
  const { voiceOpen, setVoiceOpen } = useUi();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [line, setLine] = useState(-1);
  const [speech, setSpeech] = useState(false);
  const [egg, setEgg] = useState(false);
  const timer = useRef<number | null>(null);
  const runIdRef = useRef(0);
  const playBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => setSpeech(hasSpeech()), []);

  const clearTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const stop = useCallback(() => {
    runIdRef.current += 1;
    clearTimer();
    try {
      if (hasSpeech()) window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!voiceOpen) {
      stop();
      setPhase("idle");
      setLine(-1);
      setEgg(false);
    }
  }, [voiceOpen, stop]);
  useEffect(() => stop, [stop]);

  /** Scripted fallback: reveal the transcript line by line on a timer. */
  const runScripted = useCallback((from: number, myRunId: number) => {
    const next = (i: number) => {
      if (runIdRef.current !== myRunId) return;
      if (i >= VOICE_SCRIPT.length) {
        setPhase("done");
        return;
      }
      setLine(i);
      timer.current = window.setTimeout(() => next(i + 1), Math.max(1600, VOICE_SCRIPT[i]!.length * 52));
    };
    next(from);
  }, []);

  const speakFrom = useCallback(
    (from: number) => {
      const myRunId = ++runIdRef.current;
      clearTimer();
      if (!speech) return runScripted(from, myRunId);
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        VOICE_SCRIPT.slice(from).forEach((text, k) => {
          const u = new SpeechSynthesisUtterance(text);
          u.rate = 1.02;
          u.pitch = 1;
          u.lang = "en-US";
          const voice = synth.getVoices().find((v) => /en[-_]US/i.test(v.lang) && /Samantha|Google US English|Natural|Aria|Jenny/i.test(v.name));
          if (voice) u.voice = voice;
          u.onstart = () => {
            if (runIdRef.current === myRunId) setLine(from + k);
          };
          if (from + k === VOICE_SCRIPT.length - 1) {
            u.onend = () => {
              if (runIdRef.current === myRunId) setPhase("done");
            };
          }
          u.onerror = (ev) => {
            if (runIdRef.current !== myRunId) return;
            if (ev.error === "canceled" || ev.error === "interrupted") return;
            // Some browsers expose the API but cannot speak — fall back to the script.
            synth.cancel();
            setSpeech(false);
            runScripted(from + k, myRunId);
          };
          synth.speak(u);
        });
      } catch {
        setSpeech(false);
        runScripted(from, myRunId);
      }
    },
    [speech, runScripted],
  );

  const play = () => {
    if (phase === "paused") {
      if (speech) {
        try {
          window.speechSynthesis.resume();
        } catch {
          /* ignore */
        }
      } else {
        const myRunId = ++runIdRef.current;
        runScripted(Math.max(0, line), myRunId);
      }
      setPhase("playing");
      return;
    }
    setPhase("playing");
    speakFrom(phase === "done" ? 0 : Math.max(0, line));
  };

  const pause = () => {
    if (speech) {
      try {
        window.speechSynthesis.pause();
      } catch {
        /* ignore */
      }
    } else clearTimer();
    setPhase("paused");
  };

  const restart = () => {
    stop();
    setLine(-1);
    setPhase("playing");
    speakFrom(0);
  };

  const active = phase === "playing";
  return (
    <Dialog
      open={voiceOpen}
      onClose={() => setVoiceOpen(false)}
      title="Voice briefing"
      description={speech ? "A 30-second spoken brief, read aloud by your browser’s built-in voice." : "A 30-second brief. Your browser can’t speak here, so the transcript plays instead."}
      size="md"
      className="voice"
      initialFocus={playBtn}
    >
      <div className={cx("voice__stage", active && "is-active", egg && "is-ludicrous", reduced && "is-reduced")}>
        <div className="voice__orb" aria-hidden="true">
          <span className="voice__orb-core" />
          <span className="voice__orb-ring" />
          <span className="voice__orb-ring voice__orb-ring--2" />
        </div>
        <div className="voice__wave" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <span key={i} className="voice__bar" style={{ animationDelay: `${(i % 7) * -0.13}s` }} />
          ))}
        </div>
      </div>

      <div className="voice__controls">
        {active ? (
          <button ref={playBtn} type="button" className="btn btn--primary" onClick={pause}>
            <Pause size={16} aria-hidden="true" /> Pause
          </button>
        ) : (
          <button ref={playBtn} type="button" className="btn btn--primary" onClick={play}>
            <Play size={16} aria-hidden="true" /> {phase === "paused" ? "Resume" : phase === "done" ? "Play again" : "Play brief"}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={restart} disabled={phase === "idle"}>
          <RotateCcw size={15} aria-hidden="true" /> Restart
        </button>
      </div>

      <ol className="voice__transcript" aria-label="Transcript" aria-live="polite">
        {VOICE_SCRIPT.map((text, i) => (
          <li key={i} className={cx(i === line && "is-current", i < line && "is-done")}>
            {text}
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="voice__egg"
        onClick={() => {
          setEgg(true);
          playChime();
          window.setTimeout(() => setEgg(false), 2400);
        }}
      >
        <Sparkles size={13} aria-hidden="true" /> Launch-control chime
      </button>
    </Dialog>
  );
}
