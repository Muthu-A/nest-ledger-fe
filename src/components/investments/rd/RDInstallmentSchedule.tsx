import { formatCurrency } from '../../../utils/currency'
import { formatDate } from '../../../utils/helpers'
import type { RDSummary } from '../../../types/rd'

interface InstallmentScheduleEntry {
  installmentNumber: number
  dueDate?: string | null
  amountDue?: number
  status?: string
  [key: string]: any
}

interface RDInstallmentScheduleProps {
  investment?: any
  summary?: RDSummary | null
  onRecordPayment: (installmentNumber: number) => void
}

export default function RDInstallmentSchedule({ summary, onRecordPayment }: RDInstallmentScheduleProps) {
  const schedule: InstallmentScheduleEntry[] = Array.isArray((summary as any)?.schedule)
    ? (summary as any).schedule
    : Array.isArray((summary as any)?.installments)
      ? (summary as any).installments
      : []

  if (!schedule.length) {
    return (
      <section className="drawer-section">
        <h3>Installment Schedule</h3>
        <p className="drawer-empty">No installment schedule available yet.</p>
      </section>
    )
  }

  const getDisplayStatus = (entry: InstallmentScheduleEntry) => {
    const status = String(entry.status || '').toUpperCase()
    if (status === 'PAID') return 'PAID'
    if (status === 'PARTIAL') return 'PARTIAL'
    if (status === 'MISSED') return 'MISSED'
    if (status === 'PENDING') return 'PENDING'
    return 'UPCOMING'
  }

  return (
    <section className="drawer-section">
      <h3>Installment Schedule</h3>
      <div className="table-scroll" style={{ maxWidth: '100%' }}>
        <table className="investment-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Due Date</th>
              <th>Due</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((entry) => {
              const status = getDisplayStatus(entry)
              return (
                <tr key={entry.installmentNumber ?? `installment-${Math.random()}`}>
                  <td>{entry.installmentNumber}</td>
                  <td>{entry.dueDate ? formatDate(entry.dueDate) : '—'}</td>
                  <td>{formatCurrency(Number(entry.amountDue ?? 0))}</td>
                  <td>
                    <span className="table-badge badge-gray">{status}</span>
                  </td>
                  <td>
                    <button type="button" className="button small" onClick={() => onRecordPayment(Number(entry.installmentNumber))}>
                      Record Payment
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
