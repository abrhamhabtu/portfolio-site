import { respond, titleFrom } from "./engine";
import type { ChatThread, Message } from "./types";

/** Five seeded, multi-turn case-study threads. Deterministic so they prerender. */
export const SEED_SPECS: Array<{ id: string; title: string; starred: boolean; prompts: string[] }> = [
  {
    id: "fleet-ops-av-skill",
    title: "Why fleet ops is the missing AV skill",
    starred: true,
    prompts: ["Why is fleet-operations experience valuable for autonomous vehicles?", "Show me something that proves it."],
  },
  {
    id: "decoding-tesla-vins",
    title: "Decoding Tesla VINs to find HW4 cars",
    starred: true,
    prompts: ["Walk me through the Tesla Inventory Analyzer.", "How does the VIN check digit work?"],
  },
  {
    id: "gigafactory-to-code",
    title: "From the Gigafactory floor to code",
    starred: false,
    prompts: ["Tell me about your time at the Tesla Gigafactory.", "What are you studying now?"],
  },
  {
    id: "routing-vegas-drivers",
    title: "Routing 10+ drivers across Las Vegas",
    starred: false,
    prompts: ["What did you do managing fleets at Lion Transportation?", "How do you handle a delay or route conflict?"],
  },
  {
    id: "can-you-code",
    title: "Can you actually code?",
    starred: false,
    prompts: ["How much can you really code?", "What’s the stack behind this site?"],
  },
];

/** Fixed timestamp so server and client render identical seeds. */
const SEED_EPOCH = Date.UTC(2026, 11, 1, 17, 0, 0);

export function buildSeedThreads(): ChatThread[] {
  return SEED_SPECS.map((spec, i) => {
    const at = SEED_EPOCH - i * 3_600_000;
    const messages: Message[] = [];
    spec.prompts.forEach((prompt, j) => {
      messages.push({ id: `${spec.id}-u${j}`, role: "user", text: prompt, at: at + j * 60_000 });
      messages.push({ id: `${spec.id}-a${j}`, role: "assistant", reply: respond(prompt), at: at + j * 60_000 + 5_000 });
    });
    return {
      id: spec.id,
      title: spec.title || titleFrom(spec.prompts[0]!),
      starred: spec.starred,
      createdAt: at,
      updatedAt: at + spec.prompts.length * 60_000,
      messages,
      seeded: true,
    };
  });
}

export const SEED_THREAD_IDS = SEED_SPECS.map((s) => s.id);
