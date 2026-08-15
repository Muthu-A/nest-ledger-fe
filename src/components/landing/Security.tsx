import { ShieldCheck, KeyRound, EyeOff } from "lucide-react";
import { Reveal } from "./Reveal";

const items = [
  {
    icon: ShieldCheck,
    t: "End-to-end protection",
    d: "Your data is encrypted in transit and at rest with modern protocols.",
  },
  {
    icon: KeyRound,
    t: "Strict authentication",
    d: "Secure JWT sessions, hashed passwords and rate-limiting on every entry point.",
  },
  {
    icon: EyeOff,
    t: "No third-party data selling",
    d: "Your family's financial records belong solely to you. Always.",
  },
];

export function Security() {
  return (
    <section id="security" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          Bank-grade security
        </p>
        <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-lg text-3xl font-extrabold sm:text-4xl">
          Your family&apos;s financial data, strictly protected
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {items.map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} delay={i * 70}>
            <article className="h-full rounded-2xl border border-border bg-card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
