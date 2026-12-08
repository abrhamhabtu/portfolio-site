/**
 * Pure Web Audio 80s synth-pop rendition of the classic rickroll hook.
 * Zero external requests, zero video popups, instant playback on user click,
 * CSP-clean, and cleanly stoppable at any time.
 */

interface NoteStep {
  /** MIDI note number, or null for rest */
  melody?: number;
  bass?: number;
  chord?: number[];
  kick?: boolean;
  snare?: boolean;
  hat?: boolean;
  /** Length in 16th-note steps */
  dur?: number;
}

const BPM = 113;
const STEP_SEC = 60 / BPM / 4; // 16th note

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Iconic 8-bar intro + chorus hook in Bb minor / Db major (16th-note grid)
// Bb4=70, C5=72, Db5=73, Eb5=75, F5=77, Gb5=78, Ab5=80, Ab4=68, F4=65
// Bass: Gb2=42, Ab2=44, F2=41, Bb2=46, Eb2=39
const LOOP_STEPS = 64;
const PATTERN: Record<number, NoteStep> = {
  // Bar 1 (GbMaj7): "Never gonna give you up" -> Bb4 C5 Db5 Bb4 F5 F5 Eb5
  0: { bass: 42, chord: [54, 58, 61, 65], kick: true, hat: true },
  2: { hat: true },
  3: { melody: 70, dur: 1 }, // Bb4
  4: { melody: 72, dur: 1, snare: true, hat: true }, // C5
  5: { melody: 73, dur: 1 }, // Db5
  6: { melody: 70, dur: 1, bass: 42, hat: true }, // Bb4
  7: { melody: 77, dur: 3 }, // F5
  8: { kick: true, hat: true },
  10: { melody: 77, dur: 3, bass: 44, chord: [56, 60, 63, 68], hat: true }, // F5 -> Ab
  12: { snare: true, hat: true },
  13: { melody: 75, dur: 5 }, // Eb5
  14: { bass: 44, hat: true },

  // Bar 2 (Fm7 -> Bbm7): "Never gonna let you down" -> Bb4 C5 Db5 Bb4 Eb5 Eb5 Db5 C5 Bb4
  16: { bass: 41, chord: [53, 56, 60, 63], kick: true, hat: true },
  18: { hat: true },
  19: { melody: 70, dur: 1 }, // Bb4
  20: { melody: 72, dur: 1, snare: true, hat: true }, // C5
  21: { melody: 73, dur: 1 }, // Db5
  22: { melody: 70, dur: 1, bass: 41, hat: true }, // Bb4
  23: { melody: 75, dur: 3 }, // Eb5
  24: { kick: true, hat: true },
  26: { melody: 75, dur: 3, bass: 46, chord: [58, 61, 65, 68], hat: true }, // Eb5 -> Bbm7
  28: { snare: true, hat: true },
  29: { melody: 73, dur: 2 }, // Db5
  30: { bass: 46, hat: true },
  31: { melody: 72, dur: 1 }, // C5

  // Bar 3 (GbMaj7 -> Ab): "Never gonna run around and desert you"
  32: { melody: 70, dur: 2, bass: 42, chord: [54, 58, 61, 65], kick: true, hat: true }, // Bb4
  34: { hat: true },
  35: { melody: 70, dur: 1 }, // Bb4
  36: { melody: 72, dur: 1, snare: true, hat: true }, // C5
  37: { melody: 73, dur: 1 }, // Db5
  38: { melody: 70, dur: 1, bass: 42, hat: true }, // Bb4
  39: { melody: 73, dur: 4 }, // Db5
  40: { kick: true, hat: true },
  42: { bass: 44, chord: [56, 60, 63, 68], hat: true },
  43: { melody: 75, dur: 2 }, // Eb5
  44: { snare: true, hat: true },
  45: { melody: 72, dur: 3 }, // C5
  46: { bass: 44, hat: true },

  // Bar 4 (Fm7 -> Bbm7): "...desert you" -> Bb4 Ab4 Ab4 Eb5 Db5
  48: { melody: 70, dur: 2, bass: 41, chord: [53, 56, 60, 63], kick: true, hat: true }, // Bb4
  50: { melody: 68, dur: 2, hat: true }, // Ab4
  52: { melody: 68, dur: 4, snare: true, hat: true }, // Ab4
  54: { bass: 41, hat: true },
  56: { melody: 75, dur: 4, bass: 46, chord: [58, 61, 65, 68], kick: true, hat: true }, // Eb5
  58: { hat: true },
  60: { melody: 73, dur: 4, snare: true, hat: true }, // Db5
  62: { bass: 46, hat: true },
};

class RickrollPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private listeners = new Set<(playing: boolean) => void>();

  isPlaying(): boolean {
    return this.playing;
  }

  subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    for (const fn of this.listeners) fn(this.playing);
  }

  toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  start(): boolean {
    if (this.playing) return true;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      const ctx = new AC();
      this.ctx = ctx;

      const beginLoop = () => {
        if (this.ctx !== ctx) return;
        try {
          this.playing = true;
          this.step = 0;
          this.notify();

          const tick = () => {
            if (!this.playing || this.ctx !== ctx) return;
            try {
              const s = PATTERN[this.step % LOOP_STEPS];
              if (s) this.playStep(ctx, s, ctx.currentTime + 0.02);
              this.step = (this.step + 1) % LOOP_STEPS;
            } catch {
              this.stop();
            }
          };
          tick();
          if (this.playing && this.ctx === ctx) {
            this.timer = window.setInterval(tick, STEP_SEC * 1000);
          }
        } catch {
          this.stop();
        }
      };

      if (ctx.state === "suspended") {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === "running") beginLoop();
            else this.stop();
          })
          .catch(() => {
            this.stop();
          });
      } else {
        beginLoop();
      }
      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      const old = this.ctx;
      this.ctx = null;
      void old.close().catch(() => {});
    }
    if (this.playing) {
      this.playing = false;
      this.notify();
    }
  }

  private playStep(ctx: AudioContext, s: NoteStep, t: number): void {
    // 80s bright brassy lead melody
    if (s.melody !== undefined) {
      const dur = (s.dur ?? 1) * STEP_SEC * 0.92;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(midiToHz(s.melody), t);
      osc2.frequency.setValueAtTime(midiToHz(s.melody) * 1.003, t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2800, t);
      filter.frequency.exponentialRampToValueAtTime(1100, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + dur + 0.08);
      osc2.stop(t + dur + 0.08);
    }

    // Punchy FM-ish bass
    if (s.bass !== undefined) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(midiToHz(s.bass), t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + STEP_SEC * 2.5);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + STEP_SEC * 3.2);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + STEP_SEC * 3.4);
    }

    // Warm synth pad chord
    if (s.chord) {
      for (const note of s.chord) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(midiToHz(note), t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.025, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + STEP_SEC * 7.5);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + STEP_SEC * 7.8);
      }
    }

    // 80s LinnDrum kick
    if (s.kick) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(135, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    }

    // Snare noise burst
    if (s.snare) {
      const len = Math.floor(ctx.sampleRate * 0.12);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      src.buffer = buf;
      filter.type = "highpass";
      filter.frequency.setValueAtTime(900, t);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t);
    }

    // Crisp hi-hat tick
    if (s.hat) {
      const len = Math.floor(ctx.sampleRate * 0.03);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      src.buffer = buf;
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6500, t);
      gain.gain.setValueAtTime(0.025, t);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t);
    }
  }
}

export const rickroll = new RickrollPlayer();
