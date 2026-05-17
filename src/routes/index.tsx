import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Plane, BedDouble, MessageSquare, ShieldCheck } from "lucide-react";
import { newThreadId } from "@/lib/threads";
import logo from "@/assets/logo.png";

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
    <div className="flex h-full flex-col overflow-y-auto">
      <section className="relative flex flex-1 items-center justify-center px-6 py-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklab,var(--primary)_18%,transparent),_transparent_60%)]" />
        <div className="mx-auto w-full max-w-3xl text-center">
          <div className="mx-auto mb-6 flex items-center justify-center gap-2">
            <img src={logo} alt="" width={32} height={32} className="rounded-md bg-white p-1" />
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-primary">virgin australia</span>
          </div>

          <h1 className="text-balance text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Have you been affected by a disruption?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
            We're here to help. Skip the queue — tell us about your flight and we'll sort
            rebooking, accommodation and updates in minutes.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => start()}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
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

          <div className="mt-12 grid gap-3 text-left sm:grid-cols-3">
            {[
              { icon: Plane, title: "My flight was cancelled", prompt: "My Virgin Australia flight has been cancelled. Can you help me find the next available service?" },
              { icon: BedDouble, title: "I'm stuck overnight", prompt: "I've been told my flight is delayed until tomorrow. I need somewhere to stay tonight." },
              { icon: MessageSquare, title: "I'm running late to a connection", prompt: "My inbound flight is delayed and I'm worried about missing my connection. What are my options?" },
            ].map((c) => (
              <button
                key={c.title}
                onClick={() => start(c.prompt)}
                className="group rounded-xl border border-border bg-card p-4 transition hover:border-primary/40 hover:bg-accent/30"
              >
                <c.icon className="h-4 w-4 text-primary" />
                <p className="mt-2 text-sm font-medium text-foreground">{c.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.prompt}</p>
              </button>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Your conversation is private to this browser. No login required.
          </div>
        </div>
      </section>
    </div>
  );
}
