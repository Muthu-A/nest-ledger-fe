import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Reveal } from "./Reveal";

const faqs = [
  {
    q: "Is Nest Ledger free to start?",
    a: "Yes. Create a family account, invite members and track income, expenses, budgets and goals at no cost. Advanced AI insights are part of the paid tier.",
  },
  {
    q: "How many family members can join one nest?",
    a: "Up to eight members per nest. The owner can invite by email or share a join code, and can remove members at any time.",
  },
  {
    q: "Can I track investments as well as spending?",
    a: "Absolutely. SIPs, stocks, gold, mutual funds and fixed deposits each have their own tracker, and they roll up into your family net worth.",
  },
  {
    q: "Does it work offline?",
    a: "Nest Ledger is a progressive web app. Install it to your home screen and log entries offline — everything syncs when you reconnect.",
  },
  {
    q: "How is our financial data protected?",
    a: "Data is encrypted in transit and at rest, and every record is scoped to your nest. Only members you invite can ever see your numbers.",
  },
  {
    q: "Can I export my reports?",
    a: "Yes. Monthly and yearly reports export to CSV and PDF, including income, expense, savings and budget utilisation breakdowns.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto max-w-3xl px-5">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">FAQ</p>
          <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">Questions families ask</h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f.q} delay={i * 50}>
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 text-left"
                  >
                    <span className="min-w-0 text-sm font-semibold">{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                        {f.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
