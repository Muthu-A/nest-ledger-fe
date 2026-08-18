import { useTranslation } from 'react-i18next'
import { ArrowUp, ArrowDown } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import type { InvestmentDashboardSummary } from '../../types/investment'

interface InvestmentSummaryCardsProps {
  summary: InvestmentDashboardSummary
}

export default function InvestmentSummaryCards({ summary }: InvestmentSummaryCardsProps) {
  const { t } = useTranslation()

  const cardData = [
    {
      label: t('investments.totalInvested'),
      key: 'totalInvested',
      badge: t('investments.portfolio'),
    },
    {
      label: t('investments.thisMonthInvested'),
      key: 'thisMonthInvestment',
      badge: t('investments.monthly'),
    },
    {
      label: t('investments.currentValue'),
      key: 'totalCurrentValue',
      badge: t('investments.market'),
    },
    {
      label: t('investments.totalGainLoss'),
      key: 'totalGain',
      badge: t('investments.performance'),
    },
  ]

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
                  ? `${summary.gainPercentage?.toFixed(1)}${t('investments.overallReturn')}`
                  : card.key === 'totalCurrentValue'
                  ? `${summary.gainPercentage?.toFixed(1)}${t('investments.gain')}`
                  : t('investments.vsLastMonthShort')}
              </span>
            </div>
          </article>
        )
      })}
    </div>
  )
}
