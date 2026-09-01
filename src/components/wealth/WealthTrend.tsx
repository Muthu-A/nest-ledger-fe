import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR, type FamilyWealth } from "../../lib/wealth-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../common/Card";

export function WealthTrend({ data }: { data: FamilyWealth }) {
  const trend = data.family.trend;

  return (
    <Card className="shadow-soft rounded-3xl border-border/70">
      <CardHeader>
        <CardTitle>Net worth growth</CardTitle>
        <CardDescription>Month-end snapshots over the last 12 months</CardDescription>
      </CardHeader>
      <CardContent className="h-[260px] pr-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ left: 4, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickFormatter={(v: number) => formatINR(v, true)}
            />
            <RTooltip
              cursor={{ stroke: "var(--border)" }}
              content={({ payload, label }) => {
                const p = payload?.[0]?.payload as (typeof trend)[number] | undefined;
                if (!p) return null;
                return (
                  <div className="shadow-soft rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground">
                    <p className="font-semibold">{label}</p>
                    <p className="mt-1">Net worth: {formatINR(p.netWorth)}</p>
                    <p className="text-muted-foreground">Liquid: {formatINR(p.liquid)}</p>
                    <p className="text-muted-foreground">
                      Investments: {formatINR(p.investments)}
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="netWorth"
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              fill="url(#netWorthFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
