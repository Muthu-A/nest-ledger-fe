import { Sparkles, LifeBuoy, Rocket, Layers, AlertTriangle } from "lucide-react";
import { Reveal } from "./Reveal";

const alerts = [
  {
    icon: LifeBuoy,
    title: "Emergency fund runway",
    body: "How many months of living expenses your savings cover — and the exact safety gap left to close.",
  },
  {
    icon: Rocket,
    title: "Goal acceleration tips",
    body: "Small tweaks in daily spending that pull your goal dates months earlier.",
  },
  {
    icon: Layers,
    title: "Investment diversification",
    body: "Rebalancing suggestions that spread risk and optimise long-term returns.",
  },
  {
    icon: AlertTriangle,
    title: "Spending spike warnings",
    body: "Unusual spending flagged early, before it eats into the month's savings.",
  },
];

const pillars = [
  ["Income stability", 92],
  ["Budget discipline", 78],
  ["Savings habit", 85],
  ["Investment growth", 71],
] as const;

export function AiAdvisor() {
  return (
    <section id="advisor" className="border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 scroll-mt-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Reveal>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              AI financial advisor
            </p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Your personal financial consultant, available 24/7
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              A jargon-free executive summary of every month, with clear action points — plus
              proactive alerts that arrive before the problem does.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {alerts.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 70}>
                <article className="h-full rounded-2xl border border-border bg-card p-5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={120} className="min-w-0">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Financial health score
            </p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-5xl font-extrabold text-gradient-leaf">82</span>
              <span className="pb-2 text-sm font-semibold text-muted-foreground">/ 100</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Strong month. Trim dining out by 8% to cross 90.
            </p>

            <div className="mt-6 space-y-4">
              {pillars.map(([label, v]) => (
                <div key={label} className="min-w-0">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-xs">
                    <span className="truncate text-secondary-foreground">{label}</span>
                    <span className="shrink-0 font-bold text-secondary-foreground">{v}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full gradient-leaf transition-[width] duration-1000 ease-out"
                      style={{ width: `${v}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-border bg-secondary/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                Executive summary
              </p>
              <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">
                Savings rate held at 32% for the third month. Emergency runway is 5.4 months — add
                ₹42,000 to reach the recommended six.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
