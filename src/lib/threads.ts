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

export function deriveTitle(messages: UIMessage[]): string {
  const first = messages.find((m) => m.role === "user");
  if (!first) return "New disruption case";
  const text = first.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join(" ")
    .trim();
  return text.length > 48 ? `${text.slice(0, 48)}…` : text || "New disruption case";
}

export const THREADS_EVENT = "va-threads-changed";

export function notifyThreadsChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THREADS_EVENT));
  }
}
