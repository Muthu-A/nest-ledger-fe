import { TrendingDown, TrendingUp, PiggyBank, Scale } from "lucide-react";
import { Reveal } from "./Reveal";

const stats = [
  { icon: TrendingUp, label: "Total income", value: "₹150,000", delta: "+25% vs last month" },
  { icon: TrendingDown, label: "Total expense", value: "₹4,900", delta: "-12% vs last month" },
  { icon: PiggyBank, label: "Total savings", value: "₹148,400", delta: "+22.8% vs last month" },
  { icon: Scale, label: "Net balance", value: "₹148,400", delta: "Healthy" },
];

const months = [
  { m: "Apr", inc: 30, exp: 18, sav: 22 },
  { m: "May", inc: 58, exp: 26, sav: 40 },
  { m: "Jun", inc: 96, exp: 34, sav: 70 },
  { m: "Jul", inc: 72, exp: 28, sav: 54 },
  { m: "Aug", inc: 48, exp: 22, sav: 36 },
  { m: "Sep", inc: 64, exp: 30, sav: 44 },
];

export function Reports() {
  return (
    <section id="reports" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          Deep reports & trends
        </p>
        <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-lg text-3xl font-extrabold sm:text-4xl">
          Spending insights, written in plain numbers
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Historical cash flow across 6-month and annual windows, your highest expense and best
          savings months, plus pivot tables to filter by month, category and payment channel.
        </p>
      </Reveal>


      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, delta }, i) => (
          <Reveal key={label} delay={i * 60}>
            <div className="rounded-2xl border border-border bg-card p-5">
              <Icon className="h-5 w-5 text-primary" />
              <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-extrabold text-secondary-foreground">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{delta}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={120}>
        <div className="mt-6 rounded-2xl border border-border bg-card p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <h3 className="truncate text-base font-bold">Income vs expenses vs savings</h3>
            <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              2026
            </span>
          </div>

          <div className="mt-8 flex h-52 items-end gap-3 sm:gap-6">
            {months.map(({ m, inc, exp, sav }, i) => (
              <div key={m} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="flex h-44 w-full items-end justify-center gap-1">
                  {[
                    [inc, "var(--leaf)"],
                    [exp, "var(--rose-soft)"],
                    [sav, "var(--amber-soft)"],
                  ].map(([h, c], j) => (
                    <div
                      key={j}
                      className="grow-bar w-full max-w-2.5 rounded-t"
                      style={{
                        height: `${h}%`,
                        background: c as string,
                        animationDelay: `${i * 90 + j * 40}ms`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">{m}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-5 border-t border-border pt-4">
            {[
              ["Income", "var(--leaf)"],
              ["Expenses", "var(--rose-soft)"],
              ["Savings", "var(--amber-soft)"],
            ].map(([l, c]) => (
              <span key={l} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} />
                {l}
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
