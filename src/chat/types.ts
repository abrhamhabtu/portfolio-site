export type CompanyId = "tesla" | "waymo" | "zoox" | "cruise" | "aurora";
export type ModelId = "fsd-v13" | "autopilot" | "shadow";
export type EffortId = "city" | "highway" | "track";
export type ChatMode = "web" | "recruiter";

export interface ChatContext {
  mode: ChatMode;
  company: CompanyId | null;
  model: ModelId;
  effort: EffortId;
}

export const DEFAULT_CONTEXT: ChatContext = { mode: "web", company: null, model: "fsd-v13", effort: "highway" };

export type Intent =
  | "greeting"
  | "summary"
  | "company-fit"
  | "autonomy-fit"
  | "project"
  | "projects"
  | "vin-check"
  | "experience"
  | "fleet"
  | "dispatch-approach"
  | "education"
  | "certifications"
  | "skills"
  | "artifacts"
  | "contact"
  | "location"
  | "resume"
  | "site"
  | "compensation"
  | "thanks"
  | "fallback";

export interface LinkItem {
  label: string;
  href: string;
}

export type Block =
  | { type: "p"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "projects"; slugs: string[] }
  | { type: "artifacts"; slugs: string[] }
  | { type: "kv"; title?: string; rows: Array<[string, string]> }
  | { type: "code"; lang: string; code: string; caption?: string }
  | { type: "links"; links: LinkItem[] }
  | { type: "callout"; tone: "clay" | "info"; title?: string; text: string };

export interface Reply {
  intent: Intent;
  blocks: Block[];
  suggestions: string[];
  company: CompanyId | null;
  /** Where the facts came from — surfaced in Shadow Mode. */
  sources: string[];
}

export interface UserMessage {
  id: string;
  role: "user";
  text: string;
  at: number;
}

export interface AssistantMessage {
  id: string;
  role: "assistant";
  reply: Reply;
  at: number;
}

export type Message = UserMessage | AssistantMessage;

export interface ChatThread {
  id: string;
  title: string;
  starred: boolean;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  seeded?: boolean;
}
