import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RTooltip } from "recharts";
import { AlertTriangle } from "lucide-react";
import {
  formatINR,
  groupColorVar,
  groupLabels,
  type AssetGroup,
  type FamilyWealth,
} from "../../lib/wealth-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../common/Card";

export function WealthComposition({ data }: { data: FamilyWealth }) {
  const { allocation } = data.family;

  const grouped = useMemo(() => {
    const map = new Map<AssetGroup, { value: number; items: string[]; stale: boolean }>();
    for (const a of allocation) {
      const cur = map.get(a.group) ?? { value: 0, items: [], stale: false };
      cur.value += a.currentValue;
      cur.items.push(a.category);
      cur.stale = cur.stale || Boolean(a.stale);
      map.set(a.group, cur);
    }
    const total = [...map.values()].reduce((s, g) => s + g.value, 0);
    return [...map.entries()]
      .map(([group, g]) => ({
        group,
        name: groupLabels[group],
        value: g.value,
        items: g.items,
        stale: g.stale,
        percent: (g.value / total) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [allocation]);

  const total = grouped.reduce((s, g) => s + g.value, 0);

  return (
    <Card className="shadow-soft rounded-3xl border-border/70">
      <CardHeader>
        <CardTitle>Wealth composition</CardTitle>
        <CardDescription>Where the family's money currently sits</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[220px_1fr] lg:items-center">
        <div className="relative mx-auto h-[220px] w-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={grouped}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={104}
                paddingAngle={2}
                stroke="none"
              >
                {grouped.map((g) => (
                  <Cell key={g.group} fill={groupColorVar[g.group]} />
                ))}
              </Pie>
              <RTooltip
                cursor={false}
                content={({ payload }) => {
                  const p = payload?.[0]?.payload as (typeof grouped)[number] | undefined;
                  if (!p) return null;
                  return (
                    <div className="shadow-soft rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-muted-foreground">{p.items.join(", ")}</p>
                      <p className="mt-1 font-medium">
                        {formatINR(p.value)} · {p.percent.toFixed(1)}%
                      </p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Total assets
            </span>
            <span className="text-xl font-bold">{formatINR(total)}</span>
          </div>
        </div>

        <ul className="space-y-1.5">
          {grouped.map((g) => (
            <li
              key={g.group}
              className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted"
            >
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: groupColorVar[g.group] }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {g.name}
                  {g.stale && (
                    <AlertTriangle className="ml-1.5 inline size-3 text-warning" aria-hidden />
                  )}
                </p>
                <p className="truncate text-xs text-muted-foreground">{g.items.join(" · ")}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold tabular-nums">{formatINR(g.value)}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {g.percent.toFixed(1)}%
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
