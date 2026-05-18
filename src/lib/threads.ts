import type { UIMessage } from "ai";

export type Thread = {
  id: string;
  title: string;
  updatedAt: number;
  messages: UIMessage[];
};

const KEY = "va-disruption-threads-v1";

function safeRead(): Thread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Thread[]) : [];
  } catch {
    return [];
  }
}

function safeWrite(threads: Thread[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(threads));
  } catch {
    /* ignore quota errors */
  }
}

export function loadThreads(): Thread[] {
  return safeRead().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadThread(id: string): Thread | undefined {
  return safeRead().find((t) => t.id === id);
}

export function upsertThread(thread: Thread) {
  const all = safeRead().filter((t) => t.id !== thread.id);
  all.push(thread);
  safeWrite(all);
}

export function deleteThread(id: string) {
  safeWrite(safeRead().filter((t) => t.id !== id));
}

export function newThreadId(): string {
  return `case_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export type ThreadTopic =
  | "cancellation"
  | "delay"
  | "overnight"
  | "connection"
  | "policy"
  | "baggage"
  | "general";

const TOPIC_RULES: Array<{ topic: ThreadTopic; label: string; patterns: RegExp[] }> = [
  { topic: "cancellation", label: "Flight cancelled", patterns: [/cancel/i] },
  { topic: "overnight", label: "Overnight stay", patterns: [/overnight|hotel|stuck|somewhere to stay|stranded/i] },
  { topic: "connection", label: "Missed connection", patterns: [/connect|connection|miss(ing|ed)?\s+(my\s+)?(connection|flight)/i] },
  { topic: "delay", label: "Flight delayed", patterns: [/delay|late|running late|pushed back/i] },
  { topic: "policy", label: "Policy & entitlements", patterns: [/policy|entitle|refund|compensat|rights|eu\s?261/i] },
  { topic: "baggage", label: "Baggage issue", patterns: [/bag|baggage|luggage|suitcase/i] },
];

function classify(text: string): { topic: ThreadTopic; label: string } {
  for (const r of TOPIC_RULES) {
    if (r.patterns.some((p) => p.test(text))) return { topic: r.topic, label: r.label };
  }
  return { topic: "general", label: "General help" };
}

export function deriveTopic(messages: UIMessage[]): { topic: ThreadTopic; label: string } {
  const first = messages.find((m) => m.role === "user");
  const text = first?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim() ?? "";
  return classify(text);
}

export function deriveTitle(messages: UIMessage[]): string {
  return deriveTopic(messages).label;
}

export function deriveSummary(messages: UIMessage[]): string {
  const first = messages.find((m) => m.role === "user");
  if (!first) return "Tap to continue this case";
  const text = first.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join(" ")
    .trim();
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
}

export const THREADS_EVENT = "va-threads-changed";

export function notifyThreadsChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THREADS_EVENT));
  }
}
