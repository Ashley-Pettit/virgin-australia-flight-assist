import { createFileRoute, Link } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import {
  Plane,
  BedDouble,
  MessageSquare,
  UserSearch,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from "@/components/ai-elements/tool";
import type { ToolUIPart } from "ai";
import {
  loadThread,
  upsertThread,
  deriveTitle,
  notifyThreadsChanged,
} from "@/lib/threads";

export const Route = createFileRoute("/$threadId")({
  component: ThreadPage,
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s.q === "string" ? { q: s.q } : {},

});

const QUICK_STARTS = [
  {
    icon: Plane,
    title: "My flight was cancelled",
    prompt: "My Virgin Australia flight has just been cancelled. My booking reference is ABC123. Can you help me find the next available flight?",
  },
  {
    icon: BedDouble,
    title: "I'm stuck overnight",
    prompt: "I've been told there's nothing else tonight and I need somewhere to stay. My booking reference is XYZ789.",
  },
  {
    icon: MessageSquare,
    title: "I might miss my connection",
    prompt: "My inbound flight is running late and I'm worried I'll miss my connecting flight. My booking reference is QRS456. What are my options?",
  },
];

const TOOL_META: Record<string, { icon: typeof Plane; label: string }> = {
  "tool-lookupPassenger": { icon: UserSearch, label: "Looking up your booking" },
  "tool-findRebookingOptions": { icon: Plane, label: "Finding alternative flights" },
  "tool-issueHotelVoucher": { icon: BedDouble, label: "Arranging accommodation" },
  "tool-composePassengerMessage": { icon: MessageSquare, label: "Confirming the plan" },
};

function ThreadPage() {
  const { threadId } = Route.useParams();
  const { q } = Route.useSearch();
  const [initial, setInitial] = useState<UIMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const existing = loadThread(threadId);
    setInitial(existing?.messages ?? []);
    setHydrated(true);
  }, [threadId]);

  if (!hydrated) return <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  return <ChatSurface key={threadId} threadId={threadId} initialMessages={initial} seed={q} />;
}

function ChatSurface({ threadId, initialMessages, seed }: { threadId: string; initialMessages: UIMessage[]; seed?: string }) {
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);
  const { messages, sendMessage, status, error } = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
  });
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Persist to localStorage
  useEffect(() => {
    if (messages.length === 0) return;
    upsertThread({
      id: threadId,
      title: deriveTitle(messages),
      updatedAt: Date.now(),
      messages,
    });
    notifyThreadsChanged();
  }, [messages, threadId]);

  // Keep textarea focused
  useEffect(() => {
    textareaRef.current?.focus();
  }, [threadId, status]);

  // Auto-send a seeded prompt (from landing CTA) once per thread
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current) return;
    if (seed && initialMessages.length === 0) {
      seededRef.current = true;
      sendMessage({ text: seed });
    }
  }, [seed, initialMessages.length, sendMessage]);

  const isLoading = status === "submitted" || status === "streaming";
  const isEmpty = messages.length === 0;

  const handleSubmit = (msg: PromptInputMessage) => {
    const text = msg.text?.trim();
    if (!text) return;
    sendMessage({ text });
  };

  const handleQuickStart = (prompt: string) => {
    sendMessage({ text: prompt });
  };

  return (
    <div className="flex h-full flex-col">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card/40 px-4 py-3 backdrop-blur md:px-6">
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <Link
            to="/help"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground/80 transition hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <div className="min-w-0">
            <p className="hidden text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:block">Conversation</p>
            <p className="truncate text-sm font-medium text-foreground">We're here to help</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground sm:px-3 sm:text-xs">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span className="hidden sm:inline">Guest support · 24/7</span>
          <span className="sm:hidden">24/7</span>
        </div>
      </header>


      <Conversation className="flex-1">
        <ConversationContent className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
          {isEmpty ? (
            <ConversationEmptyState
              icon={<Sparkles className="h-8 w-8 text-primary" />}
              title="Tell us what's happened"
              description="Share your flight number or booking reference and what's gone wrong. We'll handle the rest."
            >
              <div className="mt-6 grid w-full gap-2 sm:grid-cols-3">
                {QUICK_STARTS.map((q) => (
                  <button
                    key={q.title}
                    onClick={() => handleQuickStart(q.prompt)}
                    className="group rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/30"
                  >
                    <q.icon className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-sm font-medium text-foreground">{q.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{q.prompt}</p>
                  </button>
                ))}
              </div>
            </ConversationEmptyState>
          ) : (
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-xl border border-emerald-400/40 bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 px-4 py-3 text-left shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-emerald-900">
                      This isn't a normal chatbot ✨
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/75">
                      I'll resolve your issue end-to-end and can, in some circumstances,
                      organise new flights and hotel bookings on the spot.
                    </p>
                  </div>
                </div>
              </div>
              {messages.map((message) => (
                <RenderMessage key={message.id} message={message} />
              ))}
              {status === "submitted" && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shimmer>Our AI tool is analysing your situation…</Shimmer>
                </div>
              )}
              {error && (
                <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                  <AlertTriangle className="mt-0.5 h-4 w-4" />
                  <span>{error.message || "Something went wrong. Please try again."}</span>
                </div>
              )}
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border bg-card/40 px-4 py-3 sm:px-6 sm:py-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <PromptInput onSubmit={handleSubmit}>
            <PromptInputTextarea
              ref={textareaRef}
              placeholder="Tell us what's happened, or paste your booking reference…"
              autoFocus
            />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit status={status} disabled={isLoading} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  );
}

function RenderMessage({ message }: { message: UIMessage }) {
  if (message.role === "user") {
    const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
    return (
      <Message from="user">
        <MessageContent className="bg-primary text-primary-foreground">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{text}</div>
        </MessageContent>
      </Message>
    );
  }

  return (
    <div className="space-y-3">
      {message.parts.map((part, i) => {
        if (part.type === "text") {
          const cleaned = normalizeAssistantText(part.text);
          if (!cleaned.trim()) return null;
          return (
            <div key={i} className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-strong:text-foreground prose-p:my-4 prose-p:leading-relaxed prose-ul:my-4 prose-ol:my-4 prose-li:my-1.5 prose-headings:mt-6 prose-headings:mb-3 [&_br]:block [&_br]:content-[''] [&_br]:my-2">
              <ReactMarkdown remarkPlugins={[remarkBreaks]}>{cleaned}</ReactMarkdown>
            </div>
          );
        }
        if (part.type?.startsWith("tool-")) {
          return <RenderTool key={i} part={part as ToolUIPart} />;
        }
        return null;
      })}
    </div>
  );
}

// Clean up assistant text so it never shows raw tool-arg JSON and always has
// paragraph breaks, even if the model returns a wall of text.
function normalizeAssistantText(raw: string): string {
  let text = raw;
  // Strip ```json ... ``` fenced blocks
  text = text.replace(/```(?:json|JSON)?\s*\{[\s\S]*?\}\s*```/g, "");
  // Strip bare JSON-looking objects on their own (e.g. {"from":"SYD","to":"MEL"})
  text = text.replace(/\{\s*"[^{}]{1,200}"\s*:[^{}]{1,400}\}/g, "");
  // Collapse 3+ newlines to 2
  text = text.replace(/\n{3,}/g, "\n\n");
  // If the model gave us no blank lines at all, insert paragraph breaks
  // after sentence-ending punctuation followed by a space + capital letter.
  if (!/\n\s*\n/.test(text) && text.length > 220) {
    text = text.replace(/([.!?])\s+(?=[A-Z"'(])/g, "$1\n\n");
  }
  return text.trim();
}

function RenderTool({ part }: { part: ToolUIPart }) {
  const meta = TOOL_META[part.type] ?? { icon: Sparkles, label: part.type.replace("tool-", "") };
  void meta.icon;
  const output = "output" in part ? (part as { output?: unknown }).output : undefined;
  const input = "input" in part ? (part as { input?: unknown }).input : undefined;

  return (
    <Tool defaultOpen={false}>
      <ToolHeader
        type={part.type as ToolUIPart["type"]}
        state={part.state}
        title={meta.label}
      />
      <ToolContent>
        {input !== undefined ? <ToolInput input={input} /> : null}
        {output !== undefined ? (
          <ToolOutput output={<PrettyOutput type={part.type} output={output} />} errorText={undefined} />
        ) : null}
      </ToolContent>
    </Tool>
  );
}

function PrettyOutput({ type, output }: { type: string; output: unknown }) {
  if (typeof output !== "object" || output === null) {
    return <pre className="overflow-auto text-xs">{String(output)}</pre>;
  }
  const data = output as Record<string, unknown>;

  if (type === "tool-findRebookingOptions" && Array.isArray(data.options)) {
    return (
      <div className="space-y-2">
        {(data.options as Array<Record<string, unknown>>).map((o, i) => (
          <div key={i} className="rounded-md border border-border bg-background p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">{String(o.number)}</span>
              <span className="text-muted-foreground">{String(o.fare)}</span>
            </div>
            <div className="mt-1 text-muted-foreground">
              {String(o.from)} {String(o.depart)} → {String(o.to)} {String(o.arrive)} · {String(o.seats)} seats
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "tool-issueHotelVoucher") {
    return (
      <div className="rounded-md border border-border bg-background p-3 text-xs">
        <div className="font-semibold text-foreground">{String(data.hotel)}</div>
        <div className="mt-1 text-muted-foreground">
          Voucher <span className="font-mono">{String(data.voucherCode)}</span> · {String(data.nights)} night(s) · AUD {String(data.totalValue)}
        </div>
        {data.mealsIncluded ? <div className="mt-0.5 text-muted-foreground">Meals & airport transfer included</div> : null}
      </div>
    );
  }

  if (type === "tool-composePassengerMessage") {
    return (
      <div className="rounded-md border border-border bg-background p-3 text-xs">
        <div className="mb-1 flex items-center gap-2 text-muted-foreground">
          <MessageSquare className="h-3 w-3" />
          <span className="uppercase tracking-wider">{String(data.channel)}</span>
          {data.subject ? <span>· {String(data.subject)}</span> : null}
        </div>
        <div className="whitespace-pre-wrap text-foreground">{String(data.preview)}</div>
      </div>
    );
  }

  if (type === "tool-lookupPassenger") {
    return (
      <div className="rounded-md border border-border bg-background p-3 text-xs space-y-0.5">
        <div className="font-semibold text-foreground">{String(data.firstName)} {String(data.lastName)}</div>
        <div className="text-muted-foreground">Velocity {String(data.velocity)} · {String(data.email)} · {String(data.phone)}</div>
        {data.specialNeeds ? <div className="text-primary">⚑ {String(data.specialNeeds)}</div> : null}
      </div>
    );
  }

  return <pre className="overflow-auto text-xs">{JSON.stringify(output, null, 2)}</pre>;
}
