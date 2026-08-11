import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { Reveal } from "./Reveal";
import { DashboardMock } from "./DashboardMock";

export function Hero() {
  return (
    <section className="relative overflow-hidden canvas-bg">
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-16 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="min-w-0">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/70 px-3.5 py-1.5 text-xs font-semibold text-secondary-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                AI financial advisor built in
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl" style={{ color: "var(--text)" }}>
                Manage your family&apos;s{" "}
                <span className="text-gradient-leaf">wealth smarter.</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
                Track income, expenses, investments and goals for everyone under one roof — with
                personalised insights that turn everyday spending into long-term savings.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="/login"
                  className="group inline-flex items-center gap-2 rounded-full gradient-leaf px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lift transition-transform hover:scale-[1.03]"
                >
                  Create family account
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="#dashboard"
                  className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-6 py-3.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary"
                >
                  See the dashboard
                </a>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-7">
                {[
                  ["₹150k+", "Tracked monthly"],
                  ["8", "Money modules"],
                  ["100%", "Offline ready"],
                ].map(([v, k]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-xl font-extrabold text-secondary-foreground">{v}</dt>
                    <dd className="mt-1 text-xs text-muted-foreground">{k}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {/* <Reveal delay={400}>
              <p className="mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Bank-grade encryption. Your data never leaves your nest.
              </p>
            </Reveal> */}
          </div>

          <Reveal delay={200} className="min-w-0">
            <div className="float-soft">
              <DashboardMock />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
