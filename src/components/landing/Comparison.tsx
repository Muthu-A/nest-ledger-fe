import { Reveal } from "./Reveal";

const rows: [string, string, string][] = [
  ["Family tracking", "Messy chat messages & forgotten receipts", "Shared real-time ledger with live updates"],
  ["Budgeting", "Complex Excel sheets that get ignored", "Automated limits with colour-coded warnings"],
  ["Bills & dues", "Missed due dates and late fees", "Calendar view & smart push reminders"],
  ["Personal loans", "Forgotten borrowings, awkward reminders", "Clear lent/borrowed ledger with repayments"],
  ["Savings & goals", "Unclear targets, slow progress", "Target visualiser with monthly recommendations"],
  ["Investments", "Five different apps and broker logins", "Unified multi-asset portfolio dashboard"],
  ["Financial advice", "Expensive planners or guesswork", "24/7 AI advisor with a custom health score"],
  ["Data entry", "Tedious manual typing", "1-tap logging & hands-free voice assistant"],
];

export function Comparison() {
  return (
    <section className="border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Why families switch
          </p>
          <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-lg text-3xl font-extrabold sm:text-4xl">
            The old way vs the Nest Ledger way
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
            <div className="hidden grid-cols-3 gap-4 border-b border-border bg-secondary/60 px-6 py-3.5 text-xs font-bold uppercase tracking-wide text-muted-foreground sm:grid">
              <span>Feature</span>
              <span>The old way</span>
              <span className="text-primary">The Nest Ledger way</span>
            </div>

            {rows.map(([feature, old, nest]) => (
              <div
                key={feature}
                className="grid gap-2 border-b border-border px-6 py-4 last:border-0 sm:grid-cols-3 sm:gap-4"
              >
                <span className="text-sm font-bold text-secondary-foreground">{feature}</span>
                <span className="text-sm text-muted-foreground line-through decoration-muted-foreground/40">
                  {old}
                </span>
                <span className="text-sm font-medium text-secondary-foreground">{nest}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
