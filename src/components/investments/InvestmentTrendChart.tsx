import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { InvestmentTrendPoint } from '../../types/investment'

interface PortfolioTrendChartProps {
  data: InvestmentTrendPoint[];
}

export default function InvestmentTrendChart({ data }: PortfolioTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="panel empty-chart-panel">
        <p>No trend data available.</p>
      </div>
    )
  }

  return (
    <div className="panel investment-trend-chart-panel">
      <div className="panel-header">
        <h3>Monthly Investment Trend</h3>
      </div>

      <div className="investment-trend-chart-body">
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="investmentTrendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16A34A" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} formatter={(value) => `₹${value / 1000}k`} />
            <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
            <Legend verticalAlign="top" height={36} />
            <Area type="monotone" dataKey="invested" stroke="#16A34A" fillOpacity={1} fill="url(#investmentTrendGradient)" name="Invested" />
            <Area type="monotone" dataKey="currentValue" stroke="#22C55E" fillOpacity={0.2} fill="#22C55E" name="Current Value" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
