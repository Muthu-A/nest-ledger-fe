import { ArrowUp, ArrowDown } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import type { InvestmentDashboardSummary } from '../../types/investment'

interface InvestmentSummaryCardsProps {
  summary: InvestmentDashboardSummary
}

const cardData = [
  {
    label: 'Total Invested',
    key: 'totalInvested',
    badge: 'Portfolio',
  },
  {
    label: 'This Month Invested',
    key: 'thisMonthInvestment',
    badge: 'Monthly',
  },
  {
    label: 'Current Value',
    key: 'totalCurrentValue',
    badge: 'Market',
  },
  {
    label: 'Total Gain/Loss',
    key: 'totalGain',
    badge: 'Performance',
  },
]

export default function InvestmentSummaryCards({ summary }: InvestmentSummaryCardsProps) {
  return (
    <div className="investment-summary-grid">
      {cardData.map((card) => {
        const value = summary[card.key as keyof InvestmentDashboardSummary] ?? 0
        const displayValue = formatCurrency(Number(value))
        const isPositive = card.key !== 'totalGain' || Number(value) >= 0

        return (
          <article key={card.key} className="investment-summary-card">
            <div className="investment-summary-card-top">
              <div className={`investment-summary-icon ${isPositive ? 'success' : 'danger'}`}>
                {isPositive ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
              </div>
              <span className="investment-summary-badge">{card.badge}</span>
            </div>
            <div className="investment-summary-card-body">
              <span className="investment-summary-label">{card.label}</span>
              <h2>{displayValue}</h2>
            </div>
            <div className="investment-summary-card-footer">
              <span>
                {card.key === 'totalGain'
                  ? `${summary.gainPercentage?.toFixed(1)}% overall return`
                  : card.key === 'totalCurrentValue'
                  ? `${summary.gainPercentage?.toFixed(1)}% gain`
                  : 'vs last month'}
              </span>
            </div>
          </article>
        )
      })}
    </div>
  )
}
