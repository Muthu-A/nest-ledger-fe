import {
  Users,
  LayoutDashboard,
  Receipt,
  HandCoins,
  Briefcase,
  Target,
  Wallet,
  CalendarDays,
  LineChart,
  Sparkles,
  Mic,
  BarChart3,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "./Reveal";

const features = [
  {
    icon: Users,
    title: "Live household collaboration",
    body: "Private family spaces, secure invite codes and instant real-time sync across every device.",
  },
  {
    icon: LayoutDashboard,
    title: "Smart financial dashboard",
    body: "Balance, income, expenses and savings with month-over-month trends and quick actions.",
  },
  {
    icon: Receipt,
    title: "Effortless expense tracking",
    body: "15+ colour-coded categories, payment methods, notes and a clean grouped timeline.",
  },
  {
    icon: HandCoins,
    title: "Lent & borrowed tracker",
    body: "Receivables and payables with due dates, repayment history and one-click settlement.",
  },
  {
    icon: Briefcase,
    title: "Multi-source income",
    body: "Salary, freelance, business, rent, dividends and bonuses — attributed to each member.",
  },
  {
    icon: Target,
    title: "Milestone savings goals",
    body: "Target dates, progress meters and the exact monthly amount needed to get there.",
  },
  {
    icon: Wallet,
    title: "Budgets & overspend alerts",
    body: "Category limits with green, amber and red indicators as utilisation climbs.",
  },
  {
    icon: CalendarDays,
    title: "Bills & subscriptions",
    body: "Calendar view, AutoPay tags, skip or duplicate cycles, and reminders before due dates.",
  },
  {
    icon: LineChart,
    title: "Multi-asset investments",
    body: "Stocks, funds, gold, property, crypto, FD, PPF, NPS and bonds with ROI and allocation.",
  },
  {
    icon: Sparkles,
    title: "AI financial advisor",
    body: "A 0–100 health score, executive summaries and proactive alerts on your real numbers.",
  },
  {
    icon: Mic,
    title: "Hands-free voice assistant",
    body: "Speak naturally and log several expenses, income or goals in one sentence.",
  },
  {
    icon: BarChart3,
    title: "Deep reports & trends",
    body: "6-month and annual cash flow, top spending highlights and category pivot tables.",
  },
  {
    icon: Smartphone,
    title: "Installable PWA",
    body: "One-tap install on any device, offline access, silent updates and push notifications.",
  },
  {
    icon: ShieldCheck,
    title: "Bank-grade security",
    body: "Encrypted in transit and at rest, strict session control, and no third-party data selling.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary" style={{ color: "var(--text)" }}>Everything inside</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--text)" }}>
          Fourteen modules that replace your whole spreadsheet stack
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          One intelligent hub for daily money, family collaboration, long-term wealth and the advice
          that ties it all together.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body }, i) => (
          <Reveal key={title} delay={i * 45}>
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
