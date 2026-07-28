import { X, ExternalLink } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { formatDate } from '../../utils/helpers'
import type { Investment } from '../../types/investment'

interface InvestmentDetailsDrawerProps {
  investment?: Investment | null
  open: boolean
  onClose: () => void
}

export default function InvestmentDetailsDrawer({ investment, open, onClose }: InvestmentDetailsDrawerProps) {
  if (!open || !investment) return null

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="details-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Investment details</p>
            <h2>{investment.investmentName}</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          <section className="drawer-section">
            <h3>Investment information</h3>
            <div className="drawer-row">
              <span>Category</span>
              <strong>{investment.category}</strong>
            </div>
            <div className="drawer-row">
              <span>Platform</span>
              <strong>{investment.platform || '—'}</strong>
            </div>
            <div className="drawer-row">
              <span>Amount invested</span>
              <strong>{formatCurrency(investment.amountInvested)}</strong>
            </div>
            <div className="drawer-row">
              <span>Current value</span>
              <strong>{formatCurrency(investment.currentValue)}</strong>
            </div>
            <div className="drawer-row">
              <span>Gain/Loss</span>
              <strong>{formatCurrency(investment.currentValue - investment.amountInvested)}</strong>
            </div>
            <div className="drawer-row">
              <span>Purchase date</span>
              <strong>{formatDate(investment.purchaseDate)}</strong>
            </div>
            <div className="drawer-row">
              <span>Frequency</span>
              <strong>{investment.frequency}</strong>
            </div>
          </section>

          <section className="drawer-section">
            <h3>Performance summary</h3>
            <div className="drawer-row">
              <span>Status</span>
              <strong>{investment.status}</strong>
            </div>
            <div className="drawer-row">
              <span>Reminder</span>
              <strong>{investment.reminderEnabled ? formatDate(investment.reminderDate) || 'Active' : 'Off'}</strong>
            </div>
            <div className="drawer-row">

              <span>Next reminder</span>
              <strong>{formatDate(investment?.nextReminderDate)}</strong>
            </div>
            <div className="drawer-row">
              <span>Created by</span>
              <strong>{investment.createdBy || 'You'}</strong>
            </div>
            <div className="drawer-row">
              <span>Created</span>
              <strong>{investment.createdAt ? formatDate(investment.createdAt) : '—'}</strong>
            </div>
            <div className="drawer-row">
              <span>Updated</span>
              <strong>{investment.updatedAt ? formatDate(investment.updatedAt) : '—'}</strong>
            </div>
          </section>

          <section className="drawer-section">
            <h3>Notes</h3>
            <p className="drawer-notes">{investment.notes || 'No notes added for this investment.'}</p>
          </section>

          <section className="drawer-section">
            <div className="drawer-section-header">
              <h3>Transaction history</h3>
              <button type="button" className="button ghost">View full ledger <ExternalLink size={14} /></button>
            </div>
            {investment.transactions && investment.transactions.length > 0 ? (
              <div className="transaction-list">
                {investment.transactions.map((transaction) => (
                  <div key={transaction.id} className="transaction-item">
                    <div>
                      <strong>{transaction.type}</strong>
                      <p>{formatDate(transaction.date)}</p>
                    </div>
                    <div>{formatCurrency(transaction.amount)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="drawer-empty">No transaction records available.</p>
            )}
          </section>
        </div>
      </aside>
    </div>
  )
}
