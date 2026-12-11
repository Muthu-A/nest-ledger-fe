import { formatCurrency } from '../../../utils/currency'
import { formatDate } from '../../../utils/helpers'
import type { RDPaymentRecord, RDSummary } from '../../../types/rd'

interface RDPaymentHistoryProps {
  payments?: RDPaymentRecord[]
  summary?: RDSummary | null
  isLoading?: boolean
}

export default function RDPaymentHistory({ payments = [], isLoading }: RDPaymentHistoryProps) {
  if (isLoading) {
    return (
      <section className="drawer-section">
        <h3>Payment History</h3>
        <p className="drawer-empty">Loading payment history...</p>
      </section>
    )
  }

  if (!payments.length) {
    return (
      <section className="drawer-section">
        <h3>Payment History</h3>
        <p className="drawer-empty">No confirmed RD payments recorded yet.</p>
      </section>
    )
  }

  return (
    <section className="drawer-section">
      <h3>Payment History</h3>
      <div className="transaction-list">
        {payments.map((payment) => {
          const amount = Number(payment.amountPaid ?? 0)
          const isRefund = String(payment.status || '').toUpperCase() === 'REFUNDED'
          return (
            <div key={payment._id || payment.id || `${payment.installmentNumber}-${payment.paidDate}-${amount}`} className="transaction-item">
              <div>
                <strong>{payment.installmentNumber ? `Installment #${payment.installmentNumber}` : payment.status || 'RD Payment'}</strong>
                <p>{payment.paidDate ? formatDate(payment.paidDate) : '—'}</p>
              </div>
              <div>
                <strong style={{ color: isRefund ? 'var(--danger)' : 'var(--success)' }}>
                  {isRefund ? `-${formatCurrency(amount)}` : formatCurrency(amount)}
                </strong>
                <p><span className="table-badge badge-gray">{payment.status || 'PAID'}</span></p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
