import { Search } from 'lucide-react'
import type { InvestmentCategory, InvestmentFrequency } from '../../types/investment'

interface InvestmentFiltersProps {
  search: string
  category: string
  platform: string
  frequency: string
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onPlatformChange: (value: string) => void
  onFrequencyChange: (value: string) => void
}

const categories: InvestmentCategory[] = [
  'Gold',
  'Mutual Fund',
  'SIP',
  'Stocks',
  'FD',
  'RD',
  'PPF',
  'EPF',
  'Crypto',
  'Real Estate',
  'Emergency Fund',
  'Post Office',
  'Others',
]

const frequencies: InvestmentFrequency[] = ['One Time', 'Monthly', 'Quarterly', 'Yearly']

export default function InvestmentFilters({
  search,
  category,
  platform,
  frequency,
  onSearchChange,
  onCategoryChange,
  onPlatformChange,
  onFrequencyChange,
}: InvestmentFiltersProps) {
  return (
    <div className="investment-filter-panel">
      <div className="search-box">
        <Search size={18} />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search investments"
        />
      </div>
      <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
        <option value="">All categories</option>
        {categories.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={platform}
        onChange={(event) => onPlatformChange(event.target.value)}
        placeholder="Platform"
      />
      <select value={frequency} onChange={(event) => onFrequencyChange(event.target.value)}>
        <option value="">All frequencies</option>
        {frequencies.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}
