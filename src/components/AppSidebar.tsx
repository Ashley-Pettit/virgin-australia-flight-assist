import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Plus, Trash2, AlertTriangle, XCircle, Clock, BedDouble, GitBranch, BookOpen, Luggage, MessageCircle, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { loadThreads, deleteThread, newThreadId, THREADS_EVENT, notifyThreadsChanged, deriveTopic, deriveSummary, type Thread, type ThreadTopic } from "@/lib/threads";
import { BrandMark } from "@/components/BrandMark";

const TOPIC_META: Record<ThreadTopic, { icon: typeof XCircle; tone: string }> = {
  cancellation: { icon: XCircle, tone: "bg-red-500/15 text-red-200 ring-red-400/30" },
  delay: { icon: Clock, tone: "bg-amber-500/15 text-amber-200 ring-amber-400/30" },
  overnight: { icon: BedDouble, tone: "bg-violet-500/15 text-violet-200 ring-violet-400/30" },
  connection: { icon: GitBranch, tone: "bg-sky-500/15 text-sky-200 ring-sky-400/30" },
  policy: { icon: BookOpen, tone: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30" },
  baggage: { icon: Luggage, tone: "bg-orange-500/15 text-orange-200 ring-orange-400/30" },
  general: { icon: MessageCircle, tone: "bg-slate-400/15 text-slate-200 ring-slate-300/30" },
};

export function AppSidebar() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const refresh = () => setThreads(loadThreads());
    refresh();
    window.addEventListener(THREADS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(THREADS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Close drawer when navigating
  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  const handleNew = () => {
    const id = newThreadId();
    navigate({ to: "/$threadId", params: { threadId: id } });
  };

  const handleDelete = (id: string) => {
    deleteThread(id);
    notifyThreadsChanged();
    if (currentPath === `/${id}`) navigate({ to: "/" });
  };

  return (
    <>
      {/* Mobile open button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="fixed left-3 top-3 z-[999] inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-sm md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Mobile close button */}
        <button
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-sidebar-border">
        <BrandMark size="md" invert />
        <button
          onClick={handleNew}
          className="rounded-full bg-sidebar-primary/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-primary-foreground/90 ring-1 ring-sidebar-primary/30 transition hover:bg-sidebar-primary/25"
        >
          Help
        </button>
      </div>

      <button
        onClick={handleNew}
        className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-lg bg-sidebar-primary px-3 py-2.5 text-sm font-medium text-sidebar-primary-foreground transition-colors hover:opacity-90"
      >
        <Plus className="h-4 w-4" /> Start a new chat
      </button>

      <div className="mt-5 px-5 text-[11px] uppercase tracking-[0.16em] text-sidebar-foreground/50">
        Your discussions with Virgin
      </div>
      <nav className="mt-2 flex-1 overflow-y-auto px-2 pb-4">
        {threads.length === 0 && (
          <p className="px-3 py-6 text-xs text-sidebar-foreground/50">
            No conversations yet. Start a new chat if you've been affected by a disruption.
          </p>
        )}
        <ul className="space-y-0.5">
          {threads.map((t) => {
            const active = currentPath === `/${t.id}`;
            const { topic, label } = deriveTopic(t.messages);
            const meta = TOPIC_META[topic];
            const Icon = meta.icon;
            return (
              <li key={t.id} className="group relative">
                <Link
                  to="/$threadId"
                  params={{ threadId: t.id }}
                  className={cn(
                    "flex items-start gap-3 rounded-lg px-2.5 py-2.5 pr-9 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-sidebar-primary/40"
                      : "hover:bg-sidebar-accent/60 text-sidebar-foreground/90",
                  )}
                >
                  <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ring-1", meta.tone)}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold leading-tight">{label}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-sidebar-foreground/55">
                      {deriveSummary(t.messages)}
                    </span>
                    <span className="mt-1 block text-[10px] uppercase tracking-wider text-sidebar-foreground/40">
                      {new Date(t.updatedAt).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </span>
                </Link>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(t.id);
                  }}
                  aria-label="Delete case"
                  className="absolute right-2 top-2.5 rounded p-1 text-sidebar-foreground/40 opacity-0 transition hover:bg-sidebar-border hover:text-sidebar-foreground group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-3 mb-3 flex items-start gap-2.5 rounded-md border border-sidebar-border bg-sidebar-accent px-3 py-3 text-xs leading-snug text-sidebar-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sidebar-primary" />
        <span><span className="font-semibold">Demo environment.</span> Passenger data and flights are simulated.</span>
      </div>
      </aside>
    </>
  );
}
