import { X, ExternalLink } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { formatDate } from '../../utils/helpers'
import type { Investment } from '../../types/investment'

interface InvestmentDetailsDrawerProps {
  investment?: Investment | null
  open: boolean
  loading?: boolean
  onClose: () => void
  history?: any
}

export default function InvestmentDetailsDrawer({ investment, open, loading, onClose ,history}: InvestmentDetailsDrawerProps) {

  console.log("history====>",history);
  
  if (!open) return null

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="details-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Investment details</p>
            <h2>{investment?.investmentName || 'Investment history'}</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {loading && !investment ? (
            <div className="drawer-loading">
              <p>Loading history...</p>
            </div>
          ) : (
            <>
              <section className="drawer-section">
                <h3>Investment information</h3>
                <div className="drawer-row">
                  <span>Category</span>
                  <strong>{investment?.category}</strong>
                </div>
                <div className="drawer-row">
                  <span>Platform</span>
                  <strong>{investment?.platform || '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Amount invested</span>
                  <strong>{formatCurrency(investment?.amountInvested ?? 0)}</strong>
                </div>
                <div className="drawer-row">
                  <span>Current value</span>
                  <strong>{formatCurrency(investment?.currentValue ?? 0)}</strong>
                </div>
                <div className="drawer-row">
                  <span>Gain/Loss</span>
                  <strong>{formatCurrency((investment?.currentValue ?? 0) - (investment?.amountInvested ?? 0))}</strong>
                </div>
                <div className="drawer-row">
                  <span>Purchase date</span>
                  <strong>{investment?.purchaseDate ? formatDate(investment.purchaseDate) : '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Frequency</span>
                  <strong>{investment?.frequency || '—'}</strong>
                </div>
              </section>

              <section className="drawer-section">
                <h3>Performance summary</h3>
                <div className="drawer-row">
                  <span>Status</span>
                  <strong>{investment?.status || '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Reminder</span>
                  <strong>{investment?.reminderEnabled ? formatDate(investment.reminderDate) || 'Active' : 'Off'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Next reminder</span>
                  <strong>{investment?.nextReminderDate ? formatDate(investment.nextReminderDate) : '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Created by</span>
                  <strong>{investment?.createdBy || 'You'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Created</span>
                  <strong>{investment?.createdAt ? formatDate(investment.createdAt) : '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Updated</span>
                  <strong>{investment?.updatedAt ? formatDate(investment.updatedAt) : '—'}</strong>
                </div>
              </section>

              <section className="drawer-section">
                <h3>Notes</h3>
                <p className="drawer-notes">{investment?.notes || 'No notes added for this investment.'}</p>
              </section>

              <section className="drawer-section">
                <div className="drawer-section-header">
                  <h3 style={{fontWeight:'bold',color: "var(--text)"}}>Transaction history</h3>
                </div>
                {history && history.length > 0 ? (
                  <div className="transaction-list">
                    {history.map((transaction: any) => (
                      <div key={transaction.id} className="transaction-item">
                        <div>
                          <strong>{transaction.category}</strong>
                          <p>{formatDate(transaction.purchaseDate)}</p>
                        </div>
                        <div>{formatCurrency(transaction.amountInvested)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="drawer-empty">No transaction records available.</p>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
