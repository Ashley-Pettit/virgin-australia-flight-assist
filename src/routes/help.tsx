import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, Plane, BedDouble, Clock, MessageCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { newThreadId } from "@/lib/threads";
import virginLogo from "@/assets/virgin-australia-logo.png";

export const Route = createFileRoute("/help")({
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const router = useRouter();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  // Preload the chat route chunk + warm the AI endpoint on idle so the first
  // interaction feels instant.
  useEffect(() => {
    const warm = () => {
      router.preloadRoute({ to: "/$threadId", params: { threadId: "warmup" } }).catch(() => {});
      // Best-effort connection warm-up to the chat endpoint
      fetch("/api/chat", { method: "HEAD" }).catch(() => {});
    };
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) idle(warm);
    else setTimeout(warm, 200);
  }, [router]);

  const start = (key: string, seed?: string) => {
    if (loadingKey) return;
    setLoadingKey(key);
    const id = newThreadId();
    navigate({
      to: "/$threadId",
      params: { threadId: id },
      search: seed ? { q: seed } : undefined,
    });
  };

  return (
    <div className="relative block h-full overflow-y-auto overflow-x-hidden bg-background">
      {/* Hero band — Virgin peach surface with angled white reveal */}
      <section className="relative isolate overflow-hidden bg-[var(--va-peach)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-card lg:block"
          style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 100%)" }}
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <div className="mb-10 flex items-center gap-3">
              <img src={virginLogo} alt="Virgin Australia" className="h-9 w-auto" />
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--va-ink)]/15 bg-card/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--va-ink)]/70 backdrop-blur">
                Guest Recovery
              </span>
            </div>

            <h1 className="font-display text-[2.25rem] font-semibold leading-[1.05] tracking-tight text-[var(--va-ink)] sm:text-6xl">
              <span className="inline-block bg-[var(--va-ink)] px-3 py-1 text-[var(--va-peach)]">
                Disrupted?
              </span>
              <br />
              <span className="mt-3 block">We'll sort it for you.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--va-ink)]/75 sm:text-lg">
              Skip the queue. Tell us what's happened with your flight and we'll
              walk through rebooking, hotels and your Velocity entitlements —
              right here, in a couple of minutes.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={() => start("affected")}
                disabled={loadingKey !== null}
                className="group inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_color-mix(in_oklab,var(--va-red)_70%,transparent)] disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0"
              >
                {loadingKey === "affected" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Connecting you…
                  </>
                ) : (
                  <>
                    I've been affected
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
              <button
                onClick={() => start("cancellation", "Can you walk me through Virgin Australia's cancellation policy and what I'm entitled to if my flight is cancelled?")}
                disabled={loadingKey !== null}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[var(--va-red)] transition hover:bg-[var(--va-red)]/5 disabled:cursor-wait disabled:opacity-70"
              >
                {loadingKey === "cancellation" && <Loader2 className="h-4 w-4 animate-spin" />}
                Cancellation Policy
              </button>
            </div>

          </div>

          {/* Right column — Virgin-style stacked info card */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-md bg-card shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--va-ink)_45%,transparent)] ring-1 ring-[var(--va-ink)]/5">
              <div className="bg-[var(--va-red)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  Live · 24/7 disruption support
                </span>
              </div>
              <div className="p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-ink)]/60">
                  How can we help?
                </p>
                <div className="mt-4 space-y-2">
                  {[
                    { icon: Plane, title: "My flight was cancelled", prompt: "My Virgin Australia flight has been cancelled. Can you help me find the next available service?" },
                    { icon: BedDouble, title: "I'm stuck overnight", prompt: "I've been told my flight is delayed until tomorrow. I need somewhere to stay tonight." },
                    { icon: Clock, title: "Running late to a connection", prompt: "My inbound flight is delayed and I'm worried about missing my connection. What are my options?" },
                    { icon: MessageCircle, title: "Something else", prompt: "I've been affected by a disruption and need help working out what to do." },
                  ].map((c) => {
                    const active = loadingKey === c.title;
                    return (
                      <button
                        key={c.title}
                        onClick={() => start(c.title, c.prompt)}
                        disabled={loadingKey !== null}
                        className="group flex w-full items-center gap-4 rounded-sm border border-transparent px-3 py-3 text-left transition hover:border-[var(--va-ink)]/10 hover:bg-[var(--va-peach)] disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-transparent"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[var(--va-peach)] text-[var(--va-red)] group-hover:bg-card">
                          {active ? <Loader2 className="h-4 w-4 animate-spin" /> : <c.icon className="h-4 w-4" />}
                        </div>
                        <span className="flex-1 font-display text-sm font-semibold text-[var(--va-ink)]">
                          {active ? "Starting your conversation…" : c.title}
                        </span>
                        <ArrowRight className="h-4 w-4 -translate-x-1 text-[var(--va-ink)]/30 opacity-0 transition group-hover:translate-x-0 group-hover:text-[var(--va-red)] group-hover:opacity-100" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip — Virgin-style uppercase markers */}
      <div className="hidden sm:grid grid-cols-2 gap-px border-y border-border bg-border text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-ink)]/70 sm:grid-cols-4">
        {[
          "Velocity-aware",
          "EU261-equivalent guidance",
          "ACCC consumer rights",
          "Boeing 737 · 737-8 fleet",
        ].map((label) => (
          <div key={label} className="flex items-center justify-center bg-card px-4 py-5 text-center">
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
