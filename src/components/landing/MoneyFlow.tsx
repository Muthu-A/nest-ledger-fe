import { Receipt, Tags, CalendarClock, Search, Briefcase, Users2, BarChart3 } from "lucide-react";
import { Reveal } from "./Reveal";

const categories = [
  ["🛒", "Groceries"],
  ["🍽️", "Dining out"],
  ["⛽", "Fuel"],
  ["🏠", "Rent"],
  ["💡", "Utilities"],
  ["🛍️", "Shopping"],
  ["🩺", "Healthcare"],
  ["🧒", "Kids"],
  ["🎬", "Entertainment"],
];

const incomeRows = [
  ["Salary", "Swathi", "₹1,50,000"],
  ["Freelance payout", "Muthu A", "₹28,500"],
  ["Rental income", "Family", "₹18,000"],
  ["Dividends", "Ravi", "₹4,200"],
];

export function MoneyFlow() {
  return (
    <section id="tracking" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          Expenses & income
        </p>
        <h2 style={{ color: "var(--text)" }} className="mt-3 max-w-xl text-3xl font-extrabold sm:text-4xl">
          Every rupee in, every rupee out — logged in under a minute
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-2xl border border-border bg-card p-6">
            <h3 className="text-base font-bold">Effortless expense tracking</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Amounts, categories, subcategories, payment methods and notes — captured fast, then
              grouped into Today, Yesterday and clean dated timelines.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map(([e, c]) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
                >
                  <span aria-hidden>{e}</span>
                  {c}
                </span>
              ))}
              <span className="inline-flex items-center rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground">
                +6 more
              </span>
            </div>

            <ul className="mt-6 space-y-3">
              {[
                { icon: Receipt, t: "1-minute logging with notes and payment method" },
                { icon: Tags, t: "15+ colour-coded categories and emoji tags" },
                { icon: CalendarClock, t: "Timeline grouping by Today, Yesterday and date" },
                { icon: Search, t: "Smart search, month/category filters, daily averages" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-start gap-3 text-sm text-secondary-foreground">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="h-full rounded-2xl border border-border bg-card p-6">
            <h3 className="text-base font-bold">Multi-source income management</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Salaries, freelance payouts, business profits, dividends, interest, rent and bonuses —
              each attributed to the family member who earned it.
            </p>

            <div className="mt-5 space-y-2">
              {incomeRows.map(([src, who, amt]) => (
                <div
                  key={src}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background px-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{src}</span>
                    <span className="block text-[11px] text-muted-foreground">{who}</span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-primary">{amt}</span>
                </div>
              ))}
            </div>

            <ul className="mt-6 space-y-3">
              {[
                { icon: Briefcase, t: "Every income type in one categorised view" },
                { icon: Users2, t: "Member attribution for true household insight" },
                { icon: BarChart3, t: "Monthly totals, averages and top earning channels" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-start gap-3 text-sm text-secondary-foreground">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
