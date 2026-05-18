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
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-8 py-4">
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
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-8 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--va-ink)]/15 bg-card/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-ink)]/70">
              <Sparkles className="h-3.5 w-3.5" /> AI Guest Recovery
            </span>
            <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-[var(--va-ink)] sm:text-6xl">
              When your flight goes sideways,{" "}
              <span className="inline-block bg-[var(--va-ink)] px-3 py-1 text-[var(--va-peach)]">
                we sort it
              </span>{" "}
              in minutes.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--va-ink)]/75 sm:text-lg">
              An AI-powered concierge for Virgin Australia guests caught up in
              cancellations, delays and missed connections. Skip the queue,
              tell us what's happened, and get a rebooking, hotel and written
              confirmation — all in one chat.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/help"
                className="group inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5"
              >
                Get started
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-sm border border-[var(--va-red)] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[var(--va-red)] transition hover:bg-[var(--va-red)]/5"
              >
                How it works
              </a>
            </div>
            <div className="mt-8 flex items-center gap-2 text-xs text-[var(--va-ink)]/60">
              <ShieldCheck className="h-3.5 w-3.5" />
              Demo experience · No login required · Data is simulated
            </div>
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
                  My VA842 to Melbourne was just cancelled. Booking ABC123.
                </div>
                <div className="w-fit max-w-[90%] rounded-md bg-muted px-3 py-2 text-foreground">
                  Really sorry, Sarah. I've found two options out tonight —
                  the <strong>8:15pm VA856</strong> (4 seats) or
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

      {/* Features */}
      <section id="how-it-works" className="mx-auto w-full max-w-6xl px-8 py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--va-red)]">
            What it does
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            One chat. Every disruption sorted.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Built for the worst day of your trip. Tell the assistant what's
            happened and it handles the rest — without you ever standing in a
            queue or refreshing the app.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Plane, title: "Instant rebooking", body: "See the next 2–3 Virgin Australia services with seats and fares, and pick one in a tap." },
            { icon: BedDouble, title: "Hotel & meals", body: "If you're stuck overnight on us, a voucher with transfers and meals is arranged automatically." },
            { icon: Clock, title: "Connection rescue", body: "Worried about a missed connection? We'll check timings and protect you onto the next flight." },
            { icon: MessageSquare, title: "Written confirmation", body: "Every plan ends with an SMS or email so you've got the details to hand at the airport." },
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
      </section>

      {/* How it works steps */}
      <section className="bg-card/50 border-y border-border">
        <div className="mx-auto w-full max-w-6xl px-8 py-20">
          <div className="grid gap-10 lg:grid-cols-3">
            {[
              { step: "01", title: "Tell us what happened", body: "Share your booking reference or flight number and what's gone wrong, in plain English." },
              { step: "02", title: "We work the options", body: "The assistant looks up your booking, finds alternative flights, and arranges accommodation if needed." },
              { step: "03", title: "You get back on your way", body: "Confirm the plan you like and we send a written copy. No queues, no hold music." },
            ].map((s) => (
              <div key={s.step}>
                <div className="font-display text-5xl font-semibold text-[var(--va-red)]">{s.step}</div>
                <h3 className="mt-3 font-display text-xl font-semibold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-6xl px-8 py-20 text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Ready when you are.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
          Try the assistant with a sample disruption — no sign-in, no setup.
          You'll be in a live chat in seconds.
        </p>
        <Link
          to="/help"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--va-red)] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--va-red)_60%,transparent)] transition hover:-translate-y-0.5"
        >
          Get started
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border bg-card/40 py-6 text-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Demo prototype · Not affiliated with Virgin Australia
      </footer>
    </div>
  );
}
