import { X } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { formatDate } from '../../utils/helpers'
import type { Loan } from '../../types/loan'

interface RepaymentHistoryDrawerProps {
  loan?: Loan | null
  open: boolean
  loading?: boolean
  repayments?: any[] | null
  onClose: () => void
}

export default function RepaymentHistoryDrawer({ loan, open, loading, repayments, onClose }: RepaymentHistoryDrawerProps) {
  if (!open) return null

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="details-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Repayment history</p>
            <h2>{loan?.personName || 'Repayment history'}</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {loading && !loan ? (
            <div className="drawer-loading">
              <p>Loading history...</p>
            </div>
          ) : (
            <>
              <section className="drawer-section">
                <h3>Loan information</h3>
                <div className="drawer-row">
                  <span>Person</span>
                  <strong>{loan?.personName || '—'}</strong>
                </div>
                <div className="drawer-row">
                  <span>Amount</span>
                  <strong>{formatCurrency(loan?.amount ?? 0)}</strong>
                </div>
                <div className="drawer-row">
                  <span>Settled</span>
                  <strong>{formatCurrency(loan?.amountSettled ?? 0)}</strong>
                </div>
                <div className="drawer-row">
                  <span>Remaining</span>
                  <strong>{formatCurrency((loan?.amount ?? 0) - (loan?.amountSettled ?? 0))}</strong>
                </div>
                <div className="drawer-row">
                  <span>Due date</span>
                  <strong>{loan?.dueDate ? formatDate(loan.dueDate) : '—'}</strong>
                </div>
              </section>

              <section className="drawer-section">
                <h3>Notes</h3>
                <p className="drawer-notes">{loan?.notes || 'No notes added for this loan.'}</p>
              </section>

              <section className="drawer-section">
                <div className="drawer-section-header">
                  <h3 style={{fontWeight:'bold', color: 'var(--text)'}}>Payments</h3>
                </div>

                {repayments && repayments.length > 0 ? (
                  <div className="transaction-list">
                    {repayments.map((r: any) => (
                      <div key={r._id || r.id || Math.random()} className="transaction-item">
                        <div>
                          <strong>{r.notes || 'Payment'}</strong>
                          <p>{r.date ? formatDate(r.date) : '—'}</p>
                        </div>
                        <div>{formatCurrency(r.amount)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="drawer-empty">No repayment records available.</p>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
