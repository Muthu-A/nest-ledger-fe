import { Home, Car, Plane, Umbrella } from "lucide-react";
import { Reveal } from "./Reveal";

const goals = [
  { icon: Home, name: "Dream home", saved: "₹18,40,000", target: "₹40,00,000", pct: 46 },
  { icon: Car, name: "Family car", saved: "₹6,20,000", target: "₹8,00,000", pct: 78 },
  { icon: Plane, name: "Summer vacation", saved: "₹95,000", target: "₹1,50,000", pct: 63 },
  { icon: Umbrella, name: "Emergency fund", saved: "₹3,00,000", target: "₹3,00,000", pct: 100 },
];

export function SavingsGoals() {
  return (
    <section id="goals" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Savings goals</p>
        <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-lg text-3xl font-extrabold sm:text-4xl">
          Give every rupee somewhere to go
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Set a target amount and date — Nest Ledger calculates the exact monthly contribution to
          get there, logs every top-up, and keeps goals sorted as active, paused or completed.
        </p>
      </Reveal>


      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {goals.map(({ icon: Icon, name, saved, target, pct }, i) => (
          <Reveal key={name} delay={i * 80}>
            <article className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-soft">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="truncate text-base font-bold">{name}</h3>
                </div>
                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                  {pct}%
                </span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full gradient-leaf transition-[width] duration-1000 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-semibold text-secondary-foreground">{saved}</span> saved of{" "}
                {target}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
