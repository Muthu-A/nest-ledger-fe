import { Mic, Wand2, CheckCircle2 } from "lucide-react";
import { Reveal } from "./Reveal";

const parsed = [
  ["Fuel", "₹450", "Expense"],
  ["Groceries", "₹1,200", "Expense"],
];

export function VoiceAssistant() {
  return (
    <section id="voice" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Hands-free voice assistant
            </p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Log your finances on the move, without typing
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Tap the microphone and speak naturally. Nest Ledger pulls out amounts, categories,
              income and goals — even from one long, messy sentence.
            </p>
          </Reveal>

          <ul className="mt-8 space-y-4">
            {[
              {
                icon: Mic,
                t: "Natural speech logging",
                d: "“Spent 450 on fuel and 1200 on groceries” — done.",
              },
              {
                icon: Wand2,
                t: "Multi-command parsing",
                d: "Several entries, categories and members captured in one go.",
              },
              {
                icon: CheckCircle2,
                t: "Instant confirmation",
                d: "Review and save in a tap. No forms, no number pads.",
              },
            ].map(({ icon: Icon, t, d }, i) => (
              <Reveal as="li" key={t} delay={i * 80}>
                <span className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{t}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{d}</span>
                  </span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={120} className="min-w-0">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full gradient-leaf text-primary-foreground">
                <Mic className="h-5 w-5" />
                <span className="absolute inset-0 animate-ping rounded-full bg-primary/25" />
              </span>
              <div className="flex h-8 min-w-0 flex-1 items-end gap-1">
                {[40, 70, 30, 90, 55, 80, 35, 65, 45, 85, 50, 25].map((h, i) => (
                  <span
                    key={i}
                    className="grow-bar w-full rounded-sm bg-primary/50"
                    style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }}
                  />
                ))}
              </div>
            </div>

            <p className="mt-5 rounded-xl bg-secondary px-4 py-3 text-sm italic text-secondary-foreground">
              “Spent 450 on fuel and 1200 on groceries today”
            </p>

            <p className="mt-5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Parsed entries
            </p>
            <div className="mt-2 space-y-2">
              {parsed.map(([cat, amt, kind]) => (
                <div
                  key={cat}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-background px-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{cat}</span>
                    <span className="block text-[11px] text-muted-foreground">{kind}</span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-secondary-foreground">
                    {amt}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl gradient-leaf px-4 py-2.5 text-center text-xs font-semibold text-primary-foreground">
              Confirm &amp; save
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
