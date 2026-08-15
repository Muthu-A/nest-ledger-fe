import { WifiOff, Download, RefreshCw, Bell } from "lucide-react";
import { Reveal } from "./Reveal";

export function PwaSupport() {
  return (
    <section id="pwa" className="scroll-mt-24 border-y border-border bg-sidebar py-24 text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sidebar-primary">
              PWA support
            </p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Install it like an app. Use it like a habit.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-sidebar-foreground/70">
              Add Nest Ledger to your Android, iPhone, Windows or Mac home screen in one tap — no
              app store needed. Check budgets, goals and categories even with no internet.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: Download, t: "Install on any device", d: "One tap, no app store downloads." },
              { icon: WifiOff, t: "Offline ready", d: "Budgets and goals while travelling." },
              { icon: RefreshCw, t: "Silent auto-updates", d: "Latest features, zero manual work." },
              { icon: Bell, t: "Smart push notifications", d: "Bill alerts & family activity." },
            ].map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 70}>
                <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent p-4">
                  <Icon className="h-5 w-5 text-sidebar-primary" />
                  <p className="mt-3 text-sm font-bold">{t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-sidebar-foreground/65">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>


        <Reveal delay={140} className="min-w-0">
          <div className="mx-auto w-full max-w-[260px] float-soft">
            <div className="rounded-[2.2rem] border-4 border-sidebar-border bg-card p-3 shadow-lift">
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-border" />
              <div className="rounded-2xl gradient-leaf p-4 text-primary-foreground">
                <p className="text-[11px] opacity-80">This month balance</p>
                <p className="mt-1 text-2xl font-extrabold">₹148,400</p>
              </div>
              <div className="mt-3 space-y-2">
                {[
                  ["Food", "-₹1,000"],
                  ["EMI", "-₹3,400"],
                  ["Salary", "+₹150,000"],
                ].map(([a, b]) => (
                  <div
                    key={a}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5"
                  >
                    <span className="truncate text-xs font-medium text-foreground">{a}</span>
                    <span className="shrink-0 text-xs font-bold text-secondary-foreground">{b}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-accent px-3 py-2.5 text-center text-[11px] font-semibold text-accent-foreground">
                Add to Home Screen
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
