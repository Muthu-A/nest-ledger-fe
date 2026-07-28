import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Area,
  AreaChart,
} from "recharts";

interface GoalOverviewData {
  name: string;
  target: number;
  saved: number;
  remaining: number;
}

interface GoalsOverviewChartProps {
  data: GoalOverviewData[];
}

const formatAmount = (value: number) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;

  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;

  return `₹${value}`;
};

export default function GoalsOverviewChart({ data }: GoalsOverviewChartProps) {
  return (
    <div className="chart-card overview-chart-card">
      <div className="panel-header" style={{marginTop:'-20px'}}>
        <div>
          <h3>Goals Overview</h3>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="ledger-empty" style={{ minHeight: 280 }}>
          <span style={{ fontSize: 45 }}>🎯</span>

          <p>No goal data available.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={290}>
          <AreaChart
            data={data}
            margin={{
              top: 20,
              right: 20,
              left: 0,
              bottom: 10,
            }}
          >
            <defs>
              <linearGradient id="savedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />

                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="name"
              tick={{
                fontSize: 12,
                fill: "#6B7280",
              }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tickFormatter={formatAmount}
              tick={{
                fontSize: 12,
                fill: "#6B7280",
              }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;

                const row = payload[0].payload;

                return (
                  <div
                    style={{
                      background: "#fff",
                      border: "1px solid #E5E7EB",
                      borderRadius: 12,
                      padding: 12,
                      boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                    }}
                  >
                    <strong>{label}</strong>

                    <div style={{ marginTop: 8 }}>
                      <div style={{ color: "#22C55E" }}>
                        ● Target: ₹{row.target.toLocaleString()}
                      </div>

                      <div style={{ color: "#3B82F6" }}>
                        ● Saved: ₹{row.saved.toLocaleString()}
                      </div>

                      <div style={{ color: "#6B7280" }}>
                        ● Remaining: ₹{row.remaining.toLocaleString()}
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            {/* Saved Area */}

            <Area
              type="monotone"
              dataKey="saved"
              fill="url(#savedFill)"
              stroke="none"
            />

            {/* Target */}

            <Line
              type="monotone"
              dataKey="target"
              name="Target"
              stroke="#22C55E"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
            />

            <Line
              type="monotone"
              dataKey="saved"
              name="Saved"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
