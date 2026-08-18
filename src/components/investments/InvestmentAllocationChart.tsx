import { useTranslation } from 'react-i18next'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { InvestmentAllocationPoint } from '../../types/investment'

const chartColors = ['#16A34A', '#22C55E', '#06B6D4', '#8B5CF6', '#F59E0B', '#EF4444', '#0EA5E9', '#9333EA']

interface InvestmentAllocationChartProps {
  data: InvestmentAllocationPoint[];
}

import { CompactErrorBoundary } from '../common/ErrorBoundary'

function InnerInvestmentAllocationChart({ data }: InvestmentAllocationChartProps) {
  const { t } = useTranslation()

  if (!data || data.length === 0) {
    return (
      <div className="panel empty-chart-panel">
        <p>{t('investments.noAllocationDataAvailable')}</p>
      </div>
    )
  }

  return (
    <div className="panel investment-allocation-chart-panel">
      <div className="panel-header">
        <h3>{t('investments.investmentAllocation')}</h3>
      </div>
      <div className="investment-allocation-chart-body">
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={56}
              paddingAngle={4}
              stroke="transparent"
            >
              {data.map((entry, index) => (
                <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
            <Legend verticalAlign="bottom" height={48} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="allocation-legend">
        {data.map((entry) => (
          <div key={entry.category} className="allocation-legend-item">
            <span className="allocation-legend-marker" />
            <span>{entry.category}</span>
            <strong>{entry.percentage}%</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function InvestmentAllocationChart(props: InvestmentAllocationChartProps) {
  return (
    <CompactErrorBoundary pageName="Investment allocation">
      <InnerInvestmentAllocationChart {...props} />
    </CompactErrorBoundary>
  )
}
