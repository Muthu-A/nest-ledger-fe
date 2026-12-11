import { useMemo, useState } from 'react'
import type { RDPaymentIntent, RDPaymentStatus } from '../../../types/rd'

interface RDPaymentFormProps {
  installmentNumber: number
  initialValues?: Partial<RDPaymentIntent>
  onPreview: (payload: RDPaymentIntent) => void
  onCancel: () => void
}

const statusOptions: RDPaymentStatus[] = ['PAID', 'PARTIAL', 'EXTRA', 'REFUNDED']

export default function RDPaymentForm({ installmentNumber, initialValues, onPreview, onCancel }: RDPaymentFormProps) {
  const [paymentDate, setPaymentDate] = useState(initialValues?.paidDate || new Date().toISOString().slice(0, 10))
  const [amountPaid, setAmountPaid] = useState(String(initialValues?.amountPaid ?? ''))
  const [status, setStatus] = useState<RDPaymentStatus>(initialValues?.status || 'PARTIAL')
  const [notes, setNotes] = useState(initialValues?.notes || '')
  const [error, setError] = useState<string>('')

  const valid = useMemo(() => {
    const parsed = Number(amountPaid)
    return Number.isFinite(parsed) && parsed > 0 && paymentDate && installmentNumber > 0
  }, [amountPaid, installmentNumber, paymentDate])

  const handleSubmit = () => {
    if (!valid) {
      setError('Please provide a valid installment, date, and positive amount.')
      return
    }

    const payload: RDPaymentIntent = {
      installmentNumber,
      paidDate: paymentDate,
      amountPaid: Number(amountPaid),
      status,
      notes: notes.trim() || undefined,
    }

    setError('')
    onPreview(payload)
  }

  return (
    <section className="drawer-section">
      <h3>Record RD Payment</h3>
      <div style={{ display: 'grid', gap: 12 }}>
        <div>
          <label className="field-label">Installment</label>
          <input className="input" value={`#${installmentNumber}`} readOnly />
        </div>

        <div>
          <label className="field-label">Payment Date</label>
          <input className="input" type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
        </div>

        <div>
          <label className="field-label">Amount Paid</label>
          <input className="input" type="number" min="0" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="3000" />
        </div>

        <div>
          <label className="field-label">Payment Type</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as RDPaymentStatus)}>
            {statusOptions.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Notes</label>
          <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="September RD payment" />
        </div>

        {error && <p className="drawer-empty" style={{ color: 'var(--danger, #ef4444)' }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="button" onClick={handleSubmit}>Preview</button>
        </div>
      </div>
    </section>
  )
}
