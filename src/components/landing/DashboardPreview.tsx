import { Check } from "lucide-react";
import { Reveal } from "./Reveal";
import { DashboardMock } from "./DashboardMock";

const points = [
  "Month and year toggles across every chart",
  "Income vs expense vs savings, side by side",
  "Latest entries with member attribution",
  "Colour-coded stat cards for instant scanning",
];

export function DashboardPreview() {
  return (
    <section id="dashboard" className="scroll-mt-24 border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Dashboard preview
            </p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Your whole household, on one screen
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Nest Ledger opens on the numbers that matter: what came in, what went out, and what
              is left to grow. No configuration required.
            </p>
          </Reveal>

          <ul className="mt-8 space-y-3">
            {points.map((p, i) => (
              <Reveal as="li" key={p} delay={i * 80}>
                <span className="flex items-start gap-3 text-sm text-secondary-foreground">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full gradient-leaf">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </span>
                  {p}
                </span>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={120} className="min-w-0">
          <DashboardMock />
        </Reveal>
      </div>
    </section>
  );
}
