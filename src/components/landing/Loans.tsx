import { ArrowDownLeft, ArrowUpRight, History, CheckCheck } from "lucide-react";
import { Reveal } from "./Reveal";

const lent = [
  { person: "Arun", amount: "₹25,000", due: "Due 20 Sep", paid: 60 },
  { person: "Priya", amount: "₹8,000", due: "Due 02 Oct", paid: 25 },
];
const borrowed = [{ person: "Dad", amount: "₹40,000", due: "Due 15 Nov", paid: 45 }];

export function Loans() {
  return (
    <section id="loans" className="scroll-mt-24 border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Lent & borrowed
            </p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Never forget who owes what
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Separate ledgers for receivables and payables, with counterparty details, due dates
              and the full repayment journey in one slide-out drawer.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: ArrowUpRight, t: "Dual tracking", d: "Lent and borrowed kept cleanly apart." },
              { icon: History, t: "Repayment history", d: "Partial or full, with dates and notes." },
              { icon: CheckCheck, t: "One-click settlement", d: "Close a loan the moment it clears." },
              { icon: ArrowDownLeft, t: "Net position", d: "Your overall lending balance, computed." },
            ].map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 70}>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <Icon className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-sm font-bold">{t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={120} className="min-w-0">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1">
              <span className="rounded-lg bg-card px-3 py-2 text-center text-xs font-bold text-secondary-foreground shadow-soft">
                Lent · ₹33,000
              </span>
              <span className="px-3 py-2 text-center text-xs font-semibold text-muted-foreground">
                Borrowed · ₹40,000
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {[...lent, ...borrowed].map((l) => (
                <div key={l.person} className="rounded-xl border border-border bg-background p-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{l.person}</span>
                      <span className="block text-[11px] text-muted-foreground">{l.due}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-secondary-foreground">
                      {l.amount}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full gradient-leaf"
                      style={{ width: `${l.paid}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">{l.paid}% repaid</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl bg-accent px-4 py-3 text-center text-xs font-semibold text-accent-foreground">
              Net position: ₹7,000 payable
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
