import { CalendarDays, Repeat, Zap, BellRing } from "lucide-react";
import { Reveal } from "./Reveal";

const budgets = [
  { name: "Groceries", spent: "₹8,200", limit: "₹12,000", pct: 68, tone: "ok" },
  { name: "Dining out", spent: "₹4,850", limit: "₹5,000", pct: 97, tone: "warn" },
  { name: "Shopping", spent: "₹7,400", limit: "₹6,000", pct: 123, tone: "over" },
  { name: "Travel", spent: "₹2,100", limit: "₹8,000", pct: 26, tone: "ok" },
];

const toneBar: Record<string, string> = {
  ok: "var(--leaf)",
  warn: "var(--amber-soft)",
  over: "var(--rose-soft)",
};
const toneLabel: Record<string, string> = {
  ok: "On track",
  warn: "Approaching limit",
  over: "Over budget",
};

const bills = [
  ["Electricity", "12 Sep", "₹2,340", "AutoPay"],
  ["Internet", "15 Sep", "₹1,199", "Recurring"],
  ["Car insurance", "22 Sep", "₹9,800", "Manual"],
  ["OTT bundle", "28 Sep", "₹649", "AutoPay"],
];

export function BudgetsBills() {
  return (
    <section id="budgets" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Budgets & bills</p>
        <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-xl text-3xl font-extrabold sm:text-4xl">
          Limits that warn you early, dues that never slip
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-2xl border border-border bg-card p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h3 className="truncate text-base font-bold">Monthly budgets</h3>
              <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                ₹22,550 / ₹31,000
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {budgets.map((b) => (
                <div key={b.name} className="min-w-0">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                    <span className="truncate text-sm font-semibold">{b.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {b.spent} of {b.limit}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full transition-[width] duration-1000 ease-out"
                      style={{
                        width: `${Math.min(b.pct, 100)}%`,
                        background: toneBar[b.tone],
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                    {toneLabel[b.tone]} · {b.pct}% used
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="h-full rounded-2xl border border-border bg-card p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h3 className="truncate text-base font-bold">Upcoming bills</h3>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                September
              </span>
            </div>

            <div className="mt-5 space-y-2">
              {bills.map(([name, due, amt, tag]) => (
                <div
                  key={name}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background px-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{name}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {due} · {tag}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-secondary-foreground">
                    {amt}
                  </span>
                </div>
              ))}
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: CalendarDays, t: "Visual calendar of every due date" },
                { icon: Repeat, t: "Mark paid, skip a cycle or duplicate" },
                { icon: Zap, t: "AutoPay and recurring tags" },
                { icon: BellRing, t: "Push reminders before the deadline" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-start gap-2.5 text-xs text-secondary-foreground">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
