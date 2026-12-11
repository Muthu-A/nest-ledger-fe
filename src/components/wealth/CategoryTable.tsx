import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import { formatINR, groupColorVar, groupLabels, type FamilyWealth } from "../../lib/wealth-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../common/Card";

function formatCategoryLabel(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) return "Other";

  const knownLabels: Record<string, string> = {
    LIQUID_CASH: "Liquid Cash",
    PRECIOUS_METALS: "Precious Metals",
    REAL_ESTATE: "Real Estate",
    MARKET_LINKED: "Market Linked",
    GOVT_SCHEMES: "Government Schemes",
    DEPOSITS: "Deposits",
    GOLD: "Gold",
    FD: "Fixed Deposit",
    RD: "Recurring Deposit",
  };

  const normalizedKey = raw.toUpperCase().replace(/[-\s]+/g, "_");
  if (knownLabels[normalizedKey]) return knownLabels[normalizedKey];

  return raw
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function normalizeCategoryGroup(value: unknown) {
  const key = String(value ?? "").toUpperCase();
  if (key.includes("REAL_ESTATE") || key.includes("PROPERTY")) return "property" as const;
  if (key.includes("PRECIOUS") || key.includes("GOLD")) return "precious" as const;
  if (key.includes("DEPOSIT") || key.includes("GOVT") || key.includes("SCHEME") || key.includes("FD") || key.includes("RD")) return "deposits" as const;
  if (key.includes("MARKET") || key.includes("STOCK") || key.includes("SIP") || key.includes("MUTUAL")) return "market" as const;
  return "liquid" as const;
}

export function CategoryTable({ data }: { data: FamilyWealth }) {
  const holdings = data.holdingsByCategory ?? [];
  // const rows = holdings.length > 0
  //   ? holdings
  //       .filter((holding) => String(holding.category).toUpperCase() !== "LIQUID_CASH" && String(holding.group).toUpperCase() !== "LIQUID_CASH")
  //       .map((holding) => ({
  //         category: String(holding.label ?? holding.category ?? "Other"),
  //         investedAmount: holding.invested,
  //         currentValue: holding.currentValue,
  //         gainLoss: holding.gainLoss,
  //         gainLossPercentage: holding.gainLossPercentage,
  //         stale: holding.stale,
  //         group: normalizeCategoryGroup(holding.group ?? holding.category),
  //       }))
  //       .sort((a, b) => b.currentValue - a.currentValue)
  //   : [...data.family.allocation]
  //       .filter((a) => a.group !== "liquid")
  //       .map((a) => ({
  //         ...a,
  //         gainLoss: undefined,
  //         gainLossPercentage: undefined,
  //       }))
  //       .sort((a, b) => b.currentValue - a.currentValue);

  return (
    <Card className="shadow-soft rounded-3xl border-border/70">
      <CardHeader>
        <CardTitle>Holdings by category</CardTitle>
        <CardDescription>Invested amount vs current value across every instrument</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="pb-2 font-medium">Category</th>
              <th className="pb-2 text-right font-medium">Invested</th>
              <th className="pb-2 text-right font-medium">Current value</th>
              <th className="pb-2 text-right font-medium">Gain / Loss</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((r) => {
              const gain = r.gainLoss ?? r.currentValue - r.invested;
              const pct = r.gainLossPercentage ?? ((r.invested > 0 ? (gain / r.invested) * 100 : 0));
              const up = gain >= 0;
              const displayGroup = normalizeCategoryGroup(r.group ?? r.category);
              return (
                <tr key={r.category} className="border-b border-border/60 last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: groupColorVar[displayGroup] }}
                      />
                      <div>
                        <p className="font-medium">
                          {formatCategoryLabel(r.label ?? r.category)}
                          {r.stale && (
                            <AlertTriangle
                              className="ml-1.5 inline size-3 text-warning"
                              aria-label="Valuation not refreshed"
                            />
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{groupLabels[displayGroup]}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-right tabular-nums text-muted-foreground">
                    {formatINR(r.invested)}
                  </td>
                  <td className="py-3 text-right font-semibold tabular-nums">
                    {formatINR(r.currentValue)}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                        up
                          ? "bg-success/12 text-success"
                          : "bg-destructive/12 text-destructive"
                      }`}
                    >
                      {up ? (
                        <TrendingUp className="size-3" />
                      ) : (
                        <TrendingDown className="size-3" />
                      )}
                      {formatINR(gain)} ({pct.toFixed(1)}%)
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <AlertTriangle className="size-3 text-warning" /> Valuation not refreshed recently —
          shown at last known price.
        </p>
      </CardContent>
    </Card>
  );
}
