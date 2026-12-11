import { ArrowUpRight, Info, Wallet, TrendingUp, Landmark } from "lucide-react";
import { formatINR, type FamilyWealth } from "../../lib/wealth-data";
import { Tooltip, TooltipContent, TooltipTrigger } from "../common/Tooltip";

interface Props {
  data: FamilyWealth;
}

export function WealthHero({ data }: Props) {
  const { totals, changeVsLastMonth, name, memberCount } = data.family;
  const changeAmount = changeVsLastMonth.amount ?? 0;
  const changePercent = changeVsLastMonth.percent ?? 0;

  const pills = [
    { icon: Wallet, label: "Liquid balance", value: totals.liquidBalance },
    { icon: TrendingUp, label: "Investments", value: totals.investmentCurrentValue },
    { icon: Landmark, label: "Loans outstanding", value: totals.outstandingLoans > 0 ? -totals.outstandingLoans : 0 },
  ];

  return (
    <section className="bg-wealth shadow-lift relative overflow-hidden rounded-3xl p-2 text-primary-foreground sm:p-8" style={{background:"linear-gradient(135deg, oklch(0.26 0.06 152), oklch(0.42 0.13 152) 60%, oklch(0.55 0.15 140))"}}>
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/70">
            {name} 👑 · {memberCount} members
          </p>
          <div className="mt-3 flex items-center gap-2">
            <h1 className="text-sm font-medium text-primary-foreground/80">Family net worth</h1>
            <Tooltip>
              <TooltipTrigger aria-label="How net worth is calculated">
                <Info className="size-3.5 text-primary-foreground/70" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                Liquid balance + current value of all investments − outstanding loans. Money moved
                into an investment leaves the liquid balance, so nothing is counted twice.
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="text-5xl font-bold tracking-tight sm:text-6xl" style={{marginTop: "-20px"}}>
            {formatINR(totals.netWorth)}
          </p>
          {/* <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-sm font-medium">
            <ArrowUpRight className="size-4" />
            {formatINR(changeAmount)} · {changePercent}% vs last month
          </div> */}
        </div>

        <div className="grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-3 lg:w-auto">
          {pills.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-primary-foreground/12 px-4 py-3 backdrop-blur-sm"
            >
              <Icon className="size-4 text-primary-foreground/70" />
              <p className="mt-2 text-xs text-primary-foreground/70">{label}</p>
              <p className="text-lg font-semibold">{formatINR(value)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
