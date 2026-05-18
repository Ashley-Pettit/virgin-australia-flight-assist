import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Plane, BedDouble, ShieldCheck, Clock, MessageCircle } from "lucide-react";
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
    <div className="relative flex h-full flex-col overflow-y-auto bg-background">
      {/* Hero band — Virgin peach surface with angled white reveal */}
      <section className="relative isolate overflow-hidden bg-[var(--va-peach)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-card lg:block"
          style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 100%)" }}
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-8 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <div className="mb-10 flex items-center gap-3">
              <BrandMark size="md" />
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--va-ink)]/15 bg-card/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--va-ink)]/70 backdrop-blur">
                Guest Recovery
              </span>
            </div>

            <h1 className="font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-[var(--va-ink)] sm:text-6xl">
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
                onClick={() => start()}
                className="group inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_color-mix(in_oklab,var(--va-red)_70%,transparent)]"
              >
                I've been affected
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => start("My flight is on time but I'd like to understand my options if it changes.")}
                className="inline-flex items-center justify-center rounded-sm border border-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[var(--va-red)] transition hover:bg-[var(--va-red)]/5"
              >
                Just exploring
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-[var(--va-ink)]/60">
              <ShieldCheck className="h-3.5 w-3.5" />
              Private to this browser · No login required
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
                  ].map((c) => (
                    <button
                      key={c.title}
                      onClick={() => start(c.prompt)}
                      className="group flex w-full items-center gap-4 rounded-sm border border-transparent px-3 py-3 text-left transition hover:border-[var(--va-ink)]/10 hover:bg-[var(--va-peach)]"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[var(--va-peach)] text-[var(--va-red)] group-hover:bg-card">
                        <c.icon className="h-4 w-4" />
                      </div>
                      <span className="flex-1 font-display text-sm font-semibold text-[var(--va-ink)]">
                        {c.title}
                      </span>
                      <ArrowRight className="h-4 w-4 -translate-x-1 text-[var(--va-ink)]/30 opacity-0 transition group-hover:translate-x-0 group-hover:text-[var(--va-red)] group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip — Virgin-style uppercase markers */}
      <div className="grid grid-cols-2 gap-px border-y border-border bg-border text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-ink)]/70 sm:grid-cols-4">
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

      {/* Demo explainer — for interview context */}
      <section className="mx-auto w-full max-w-3xl px-8 py-16 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-red)]">
          What is this?
        </p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--va-ink)] sm:text-3xl">
          An AI-powered guest recovery demo
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[var(--va-ink)]/70">
          This is a concept I built for a job interview. It shows how a large language model
          can be wrapped in a branded, user-friendly interface to help airline passengers
          self-serve when their travel is disrupted.
        </p>
        <div className="mt-8 grid gap-6 text-left sm:grid-cols-3">
          {[
            {
              title: "Conversational AI",
              body: "Natural-language chat that understands cancellation, delay and rebooking scenarios and responds with actionable next steps.",
            },
            {
              title: "Virgin Australia branding",
              body: "Real logo, colour palette and typography to show how the experience can feel native to the airline rather than a generic bot.",
            },
            {
              title: "Fast, focused flow",
              body: "No account required. The assistant gathers what it needs, offers relevant options and keeps the passenger moving.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-sm bg-card p-5 ring-1 ring-[var(--va-ink)]/5">
              <h3 className="font-display text-sm font-semibold text-[var(--va-ink)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--va-ink)]/60">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
