import { Reveal } from "./Reveal";

const assets = [
  ["Stocks", 30, "var(--leaf)"],
  ["Mutual funds & SIP", 26, "var(--leaf-deep)"],
  ["Gold", 14, "var(--amber-soft)"],
  ["Real estate", 18, "var(--mint)"],
  ["FD, PPF, NPS & bonds", 9, "var(--rose-soft)"],
  ["Crypto", 3, "var(--muted-foreground)"],
] as const;

const trend = [42, 48, 45, 55, 60, 58, 66, 72, 70, 79, 85, 92];

export function Investments() {
  return (
    <section id="investments" className="scroll-mt-24 border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Multi-asset portfolio
          </p>
          <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-xl text-3xl font-extrabold sm:text-4xl">
            All your family wealth, in one portfolio view
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Stocks, mutual funds, SIPs, gold, real estate, crypto, FDs, PPF, NPS and bonds — with
            invested value, current value, returns and automated SIP and maturity reminders.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            ["Total invested", "₹24,80,000"],
            ["Current value", "₹31,46,500"],
            ["Overall returns", "+26.9%"],
          ].map(([l, v], i) => (
            <Reveal key={l} delay={i * 70}>
              <div className="rounded-2xl border border-border bg-card p-5">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{l}</p>
                <p className="mt-1 text-2xl font-extrabold text-secondary-foreground">{v}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-border bg-card p-6">
              <h3 className="text-base font-bold">Asset allocation</h3>
              <div className="mt-5 flex h-3 overflow-hidden rounded-full">
                {assets.map(([name, pct, color]) => (
                  <span key={name} style={{ width: `${pct}%`, background: color }} />
                ))}
              </div>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {assets.map(([name, pct, color]) => (
                  <li
                    key={name}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-xs"
                  >
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
                    <span className="truncate text-muted-foreground">{name}</span>
                    <span className="font-bold text-secondary-foreground">{pct}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="h-full rounded-2xl border border-border bg-card p-6">
              <h3 className="text-base font-bold">12-month portfolio trend</h3>
              <div className="mt-6 flex h-40 items-end gap-1.5">
                {trend.map((h, i) => (
                  <div
                    key={i}
                    className="grow-bar w-full rounded-t gradient-leaf"
                    style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}
                  />
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Net wealth trajectory over the past year, updated as values change.
              </p>
              <div className="mt-4 rounded-xl bg-accent px-4 py-3 text-xs font-semibold text-accent-foreground">
                Reminder: SIP debit ₹15,000 on 5 Sep · FD matures 21 Oct
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
