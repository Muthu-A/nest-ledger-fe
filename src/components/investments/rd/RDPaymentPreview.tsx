import { formatCurrency } from '../../../utils/currency'
import { formatDate } from '../../../utils/helpers'
import type { RDPaymentPreviewResponse } from '../../../types/rd'

interface RDPaymentPreviewProps {
  preview: RDPaymentPreviewResponse | null
  onBack: () => void
  onConfirm: () => void
  isConfirming: boolean
}

export default function RDPaymentPreview({ preview, onBack, onConfirm, isConfirming }: RDPaymentPreviewProps) {
  const previewData = preview?.preview ?? {}
  const summary = previewData.summary ?? {}
  const firstInstallment = previewData.installments?.[0] ?? {}

  if (!preview) {
    return null
  }

  return (
    <section className="drawer-section">
      <h3>Confirm RD Payment</h3>
      <div style={{ display: 'grid', gap: 10 }}>
        <div className="drawer-row"><span>Installment</span><strong>#{firstInstallment.installmentNumber ?? '—'}</strong></div>
        <div className="drawer-row"><span>Due Amount</span><strong>{formatCurrency(Number(firstInstallment.amountDue ?? 0))}</strong></div>
        <div className="drawer-row"><span>Payment Amount</span><strong>{formatCurrency(Number(firstInstallment.confirmedAmount ?? 0))}</strong></div>
        <div className="drawer-row"><span>Payment Date</span><strong>{firstInstallment.paidDate ? formatDate(firstInstallment.paidDate) : '—'}</strong></div>
        <div className="drawer-row"><span>Payment Status</span><strong>{firstInstallment.historicalStatus ?? '—'}</strong></div>
        <div className="drawer-row"><span>Actual Deposited</span><strong>{formatCurrency(Number(summary.actualDeposited ?? 0))}</strong></div>
        <div className="drawer-row"><span>Current Value</span><strong>{formatCurrency(Number(summary.currentValue ?? 0))}</strong></div>
        <div className="drawer-row"><span>Remaining Due</span><strong>{formatCurrency(Number(summary.remainingDue ?? 0))}</strong></div>
        <div className="drawer-row"><span>Partial Installments</span><strong>{Number(summary.partialInstallments ?? 0)}</strong></div>
        <p className="drawer-empty">This payment has not been recorded yet.</p>
        {preview?.warnings?.length ? (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {preview.warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        ) : null}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="button secondary" onClick={onBack}>Back</button>
          <button type="button" className="button" onClick={onConfirm} disabled={isConfirming}>
            {isConfirming ? 'Confirming...' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </section>
  )
}
