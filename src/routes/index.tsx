import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  ArrowRight,
  Sparkles,
  MessageSquare,
  Plane,
  BedDouble,
  ShieldCheck,
  Clock,
  Bot,
  MessageCircle,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export const Route = createFileRoute("/")({
  component: MarketingLanding,
});

function MarketingLanding() {
  const router = useRouter();

  useEffect(() => {
    const warm = () => {
      router.preloadRoute({ to: "/help" }).catch(() => {});
    };
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) idle(warm);
    else setTimeout(warm, 200);
  }, [router]);

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-background">
      {/* Top nav */}
      <header className="sticky top-0 z-20 border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 sm:px-8 py-4">
          <BrandMark size="md" />
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:inline">
              Guest Recovery · Demo
            </span>
            <Link
              to="/help"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--va-red)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
            >
              Get started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[var(--va-peach)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-card lg:block"
          style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-8 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--va-ink)]/15 bg-card/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-ink)]/70">
              <Sparkles className="h-3.5 w-3.5" /> Interview Prototype
            </span>
            <h1 className="mt-6 font-display text-[2rem] font-semibold leading-[1.05] sm:text-[2.5rem] tracking-tight text-[var(--va-ink)] sm:text-5xl">
              An AI concierge for the worst day of a guest's trip.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--va-ink)]/75 sm:text-lg">
              A working prototype I've built to show how Virgin Australia could
              use an LLM-powered assistant to handle flight disruption end-to-end
              — without putting guests in a queue.
            </p>
            <Link
              to="/help"
              className="group mt-8 inline-flex w-fit items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5"
            >
              Let's see it
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mock chat preview */}
          <div className="relative">
            <div className="overflow-hidden rounded-md bg-card shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--va-ink)_45%,transparent)] ring-1 ring-[var(--va-ink)]/5">
              <div className="flex items-center justify-between bg-[var(--va-red)] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  Guest Help · Live
                </span>
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="space-y-3 p-5 text-sm">
                <div className="ml-auto w-fit max-w-[85%] rounded-md bg-[var(--va-peach)] px-3 py-2 text-[var(--va-ink)]">
                  My VA842 to Melbourne was just cancelled.
                </div>
                <div className="w-fit max-w-[90%] rounded-md bg-muted px-3 py-2 text-foreground">
                  Really sorry — looks like a lightning strike near SYD.
                  I've found <strong>8:15pm VA856</strong> (4 seats) or
                  <strong> 11:30pm VA868</strong>. Which suits you?
                </div>
                <div className="ml-auto w-fit max-w-[85%] rounded-md bg-[var(--va-peach)] px-3 py-2 text-[var(--va-ink)]">
                  The 8:15 please.
                </div>
                <div className="w-fit max-w-[90%] rounded-md bg-muted px-3 py-2 text-foreground">
                  Done. Confirmation sent to your phone. Lounge access added
                  for the wait.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-red)]">
          The problem
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Disruption is the moment guests judge an airline.
        </h2>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          When a flight is cancelled or delayed, the existing experience funnels
          guests into long queues, hold music and self-service flows that weren't
          designed for the emotional weight of "I'm not going to make it home
          tonight." Most of the work — looking up the booking, finding the next
          service, organising a hotel, sending a confirmation — is repetitive
          and well-suited to automation.
        </p>
      </section>

      {/* The solution */}
      <section className="bg-card/50 border-y border-border">
        <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-red)]">
            The solution
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A single chat that does the work for the guest.
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground">
            An LLM agent fronts the experience and a set of typed tools do the
            real work — looking up the passenger, finding alternative flights,
            issuing hotel vouchers, and composing the confirmation message. The
            guest never sees the plumbing; they just see a calm, Australian
            voice that takes ownership and resolves the situation.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MessageCircle, title: "Conversational front door", body: "Guests describe what's happened in plain English — no forms, no IVR." },
              { icon: Bot, title: "Agent + tools", body: "The model orchestrates booking lookup, rebooking, accommodation and messaging tools." },
              { icon: ShieldCheck, title: "Always on tone", body: "Tone, policy and escalation rules are baked into the system prompt, not left to chance." },
              { icon: Clock, title: "Minutes, not hours", body: "End-to-end recovery in a single conversation, while staff focus on the cases that need a human." },
            ].map((f) => (
              <div key={f.title} className="rounded-lg border border-border bg-card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--va-peach)] text-[var(--va-red)]">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-red)]">
          How it works
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          One flight number in. A sorted guest out.
        </h2>

        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          {[
            { step: "01", title: "Guest shares a flight number", body: "The only thing the assistant asks for. Nothing more, nothing less." },
            { step: "02", title: "Agent diagnoses & rebooks", body: "It names a specific cause, apologises, calls the rebooking tool and presents 2–3 clear options." },
            { step: "03", title: "Plan confirmed in writing", body: "Hotel and meals are arranged if needed, and a written confirmation is sent — no follow-up call required." },
          ].map((s) => (
            <div key={s.step}>
              <div className="font-display text-5xl font-semibold text-[var(--va-red)]">{s.step}</div>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20 text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Want to see it in action?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
          Jump into the live prototype and try a disruption — any flight number
          will do.
        </p>
        <Link
          to="/help"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5"
        >
          Let's see it
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border bg-card/40 py-6 text-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Interview prototype · Not affiliated with Virgin Australia
      </footer>
    </div>
  );
}
