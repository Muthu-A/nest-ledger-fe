import { formatCurrency } from '../../../utils/currency'
import { formatDate } from '../../../utils/helpers'
import type { Investment } from '../../../types/investment'
import type { RDSummary } from '../../../types/rd'

interface RDOverviewProps {
  investment?: Investment | null
  summary?: RDSummary | null
  isLoading?: boolean
  isUpdatingAutoPay?: boolean
  onToggleAutoPay?: (enabled: boolean) => void | Promise<void>
}

export default function RDOverview({ investment, summary, isLoading, isUpdatingAutoPay = false, onToggleAutoPay }: RDOverviewProps) {
  if (isLoading) {
    return (
      <section className="drawer-section">
        <h3>RD Overview</h3>
        <p className="drawer-empty">Loading RD summary...</p>
      </section>
    )
  }

  if (!summary) {
    return (
      <section className="drawer-section">
        <h3>RD Overview</h3>
        <p className="drawer-empty">RD summary is not available.</p>
      </section>
    )
  }

  const profit = Number(summary.profitLoss ?? 0)
  const autopayEnabled = Boolean(summary.autopayEnabled)
  const lastAutoPayChange = summary.autopayEnabledAt ?? summary.autopayDisabledAt ?? null
  const lastAutoPayLabel = autopayEnabled ? 'Enabled' : 'Disabled'

  const handleToggle = async () => {
    if (!onToggleAutoPay) return

    const nextEnabled = !autopayEnabled
    const confirmed = window.confirm(
      nextEnabled
        ? 'Enable RD AutoPay? Future eligible installments can be automatically captured. This does not create historical payments or change existing payment records.'
        : 'Disable RD AutoPay? Future automatic captures will stop and existing payment records will remain unchanged.'
    )

    if (!confirmed) return

    await onToggleAutoPay(nextEnabled)
  }

  return (
    <section className="drawer-section">
      <h3>RD Overview</h3>

      <div className="drawer-row" style={{ alignItems: 'flex-start' }}>
        <span>RD AutoPay</span>
        <div style={{ display: 'grid', gap: 6, justifyItems: 'flex-end', textAlign: 'right' }}>
          <strong style={{ color: autopayEnabled ? 'var(--success)' : 'var(--muted)' }}>
            {autopayEnabled ? 'ON' : 'OFF'}
          </strong>
          <small style={{ color: 'var(--muted)', maxWidth: 220 }}>
            Automatically capture the scheduled installment when it becomes due.
          </small>
          <button
            type="button"
            className="button small"
            onClick={handleToggle}
            disabled={isUpdatingAutoPay}
            style={{ justifySelf: 'flex-end' }}
          >
            {isUpdatingAutoPay ? 'Updating...' : autopayEnabled ? 'Disable AutoPay' : 'Enable AutoPay'}
          </button>
        </div>
      </div>

      {lastAutoPayChange ? (
        <div className="drawer-row">
          <span>Last changed</span>
          <strong>{formatDate(lastAutoPayChange)}</strong>
        </div>
      ) : null}

      <div className="drawer-row">
        <span>Planned Principal</span>
        <strong>{formatCurrency(Number(summary.plannedPrincipal ?? investment?.amountInvested ?? 0))}</strong>
      </div>
      <div className="drawer-row">
        <span>Actual Deposited</span>
        <strong>{formatCurrency(Number(summary.actualDeposited ?? 0))}</strong>
      </div>
      <div className="drawer-row">
        <span>Current Value</span>
        <strong>{formatCurrency(Number(summary.currentValue ?? investment?.currentValue ?? 0))}</strong>
      </div>
      <div className="drawer-row">
        <span>Profit / Loss</span>
        <strong style={{ color: profit >= 0 ? 'var(--success)' : 'var(--error)' }}>
          {formatCurrency(profit)}
        </strong>
      </div>
      <div className="drawer-row">
        <span>Maturity Amount</span>
        <strong>{formatCurrency(Number(summary.maturityAmount ?? 0))}</strong>
      </div>
      <div className="drawer-row">
        <span>Paid Installments</span>
        <strong>{Number(summary.paidInstallments ?? 0)}</strong>
      </div>
      <div className="drawer-row">
        <span>Partial Installments</span>
        <strong>{Number(summary.partialInstallments ?? 0)}</strong>
      </div>
      <div className="drawer-row">
        <span>Missed Installments</span>
        <strong>{Number(summary.missedInstallments ?? 0)}</strong>
      </div>
      <div className="drawer-row">
        <span>Remaining Due</span>
        <strong>{formatCurrency(Number(summary.remainingDue ?? 0))}</strong>
      </div>
      <div className="drawer-row">
        <span>Excess Payment</span>
        <strong>{formatCurrency(Number(summary.excessPayment ?? 0))}</strong>
      </div>
    </section>
  )
}
