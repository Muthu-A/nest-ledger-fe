import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";

const testimonials = [
  {
    quote:
      "We used to argue about money once a month. Now we just open Nest Ledger together on Sunday and the numbers do the talking.",
    name: "Muthu A.",
    role: "Family owner, Chennai",
  },
  {
    quote:
      "The investment tracker pulled my SIPs, gold and FDs into one view. First time I actually knew our net worth.",
    name: "Swathi R.",
    role: "Product designer",
  },
  {
    quote:
      "The AI insights flagged that our food budget was 65% spent by the 13th. Saved us about ₹4,000 that month.",
    name: "Ravi K.",
    role: "Parent of two",
  },
];

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Testimonials</p>
        <h2 className="mt-3 max-w-lg text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--text)" }}>
          Families who stopped guessing
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-4 lg:grid-cols-3">
        {testimonials.map((t, i) => (
          <Reveal key={t.name} delay={i * 90}>
            <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-1">
              <Quote className="h-6 w-6 text-primary" />
              <blockquote className="mt-4 grow text-sm leading-relaxed text-secondary-foreground">
                {t.quote}
              </blockquote>
              <figcaption className="mt-6 flex min-w-0 items-center gap-3 border-t border-border pt-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full gradient-leaf text-xs font-bold text-primary-foreground">
                  {t.name[0]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
