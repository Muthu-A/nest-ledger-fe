import {
  Users,
  LineChart,
  Sparkles,
  Target,
  BellRing,
  HeartPulse,
  Wallet,
  PieChart,
} from "lucide-react";
import { Reveal } from "./Reveal";

const features = [
  {
    icon: Users,
    title: "Family finance",
    body: "Manage every family member's income, and spending together in one shared ledger.",
  },
  {
    icon: LineChart,
    title: "Investment tracker",
    body: "SIPs, stocks, gold, mutual funds and fixed deposits — valued and charted automatically.",
  },
  {
    icon: Sparkles,
    title: "AI financial advisor",
    body: "Personalised insights that read your real numbers and suggest the next best money move.",
  },
  {
    icon: Target,
    title: "Smart goals",
    body: "Home, car, vacation or emergency fund — set targets and watch progress compound.",
  },
  {
    icon: BellRing,
    title: "Bills & reminders",
    body: "Recurring bills, EMIs and due dates surfaced before they turn into late fees.",
  },
  {
    icon: HeartPulse,
    title: "Financial health score",
    body: "One number that tells your family how well the month actually went.",
  },
  {
    icon: Wallet,
    title: "Budget planning",
    body: "Category budgets with spent, remaining and utilisation tracked live every day.",
  },
  {
    icon: PieChart,
    title: "Expense breakdown",
    body: "See exactly where the money goes, split by category, member and month.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Everything inside</p>
        <h2 className="mt-3 max-w-xl text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--text)" }}>
          Eight modules that replace your spreadsheet stack
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body }, i) => (
          <Reveal key={title} delay={i * 60}>
            <article className="group h-full rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:gradient-leaf group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
