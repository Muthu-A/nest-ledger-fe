import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import { formatINR, groupColorVar, groupLabels, type FamilyWealth } from "../../lib/wealth-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../common/Card";

export function CategoryTable({ data }: { data: FamilyWealth }) {
  const rows = [...data.family.allocation]
    .filter((a) => a.group !== "liquid")
    .sort((a, b) => b.currentValue - a.currentValue);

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
            {rows.map((r) => {
              const gain = r.currentValue - r.investedAmount;
              const pct = (gain / r.investedAmount) * 100;
              const up = gain >= 0;
              return (
                <tr key={r.category} className="border-b border-border/60 last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: groupColorVar[r.group] }}
                      />
                      <div>
                        <p className="font-medium">
                          {r.category}
                          {r.stale && (
                            <AlertTriangle
                              className="ml-1.5 inline size-3 text-warning"
                              aria-label="Valuation not refreshed"
                            />
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{groupLabels[r.group]}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-right tabular-nums text-muted-foreground">
                    {formatINR(r.investedAmount)}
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
