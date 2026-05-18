import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Plane, BedDouble, MessageSquare, ShieldCheck, Clock, Sparkles } from "lucide-react";
import { newThreadId } from "@/lib/threads";
import { BrandMark } from "@/components/BrandMark";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();

  const start = (seed?: string) => {
    const id = newThreadId();
    navigate({
      to: "/$threadId",
      params: { threadId: id },
      search: seed ? { q: seed } : undefined,
    });
  };

  return (
    <div className="relative flex h-full flex-col overflow-y-auto">
      {/* Brand gradient backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_80%_-10%,_color-mix(in_oklab,var(--primary)_28%,transparent),_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_-10%_110%,_color-mix(in_oklab,var(--sidebar)_30%,transparent),_transparent_60%)]" />
      </div>

      <section className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-8 flex items-center justify-between">
            <BrandMark size="md" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-3 w-3 text-primary" />
              AI guest support
            </span>
          </div>

          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Disruption support — live
            </span>

            <h1 className="mt-6 text-balance font-display text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl">
              Have you been affected
              <br />
              by a <span className="text-primary">disruption</span>?
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
              We're here to help. Skip the queue — tell us about your flight and we'll sort
              rebooking, accommodation and updates in minutes.
            </p>

            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={() => start()}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:shadow-primary/40 hover:-translate-y-0.5"
              >
                I've been affected
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => start("My flight is on time but I'd like to understand my options if it changes.")}
                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Just exploring my options
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-3 text-left sm:grid-cols-3">
            {[
              { icon: Plane, title: "My flight was cancelled", prompt: "My Virgin Australia flight has been cancelled. Can you help me find the next available service?" },
              { icon: BedDouble, title: "I'm stuck overnight", prompt: "I've been told my flight is delayed until tomorrow. I need somewhere to stay tonight." },
              { icon: Clock, title: "Running late to a connection", prompt: "My inbound flight is delayed and I'm worried about missing my connection. What are my options?" },
            ].map((c) => (
              <button
                key={c.title}
                onClick={() => start(c.prompt)}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card/80 p-5 text-left backdrop-blur transition hover:border-primary/40 hover:bg-card hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <c.icon className="h-4 w-4" />
                </div>
                <p className="mt-3 font-display text-base font-semibold text-foreground">{c.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.prompt}</p>
                <ArrowRight className="absolute right-4 top-5 h-4 w-4 -translate-x-1 text-muted-foreground/40 opacity-0 transition group-hover:translate-x-0 group-hover:text-primary group-hover:opacity-100" />
              </button>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Your conversation is private to this browser. No login required.
          </div>
        </div>
      </section>

      <div className="flex items-center justify-center gap-6 border-t border-border/60 bg-card/40 px-6 py-4 text-[11px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur">
        <span>Velocity Frequent Flyer aware</span>
        <span className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">EU261-equivalent guidance</span>
        <span className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">24/7</span>
      </div>
    </div>
  );
}

