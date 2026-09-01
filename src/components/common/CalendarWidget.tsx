import dayjs from 'dayjs'
import type { BillSummary } from '../../types/bill'

interface CalendarWidgetProps {
  events: BillSummary['calendarEvents']
}

const statusMap = {
  paid: 'paid',
  overdue: 'overdue',
  reminder: 'reminder',
  upcoming: 'upcoming',
}

export default function CalendarWidget({ events }: CalendarWidgetProps) {
  const today = dayjs()
  const start = today.startOf('month')
  const daysInMonth = today.daysInMonth()
  const startOffset = start.day()

  const eventMap = new Map<string, { status: string; billName?: string }>()
  events.forEach((event:any) => {
    const dateValue = event?.status?.toLowerCase() === 'paid' ? event.paidDate || event?.dueDate : event?.dueDate
    const eventDateKey = dayjs(dateValue).format('YYYY-MM-DD')
    eventMap.set(eventDateKey, {
      status: statusMap[event?.status?.toLowerCase() as keyof typeof statusMap],
      billName: event.billName,
    })
  })

  const cells = Array.from({ length: startOffset + daysInMonth }).map((_, index) => {
    const dayIndex = index - startOffset + 1
    const date = dayjs(start).add(dayIndex - 1, 'day')
    const dayKey = date.format('YYYY-MM-DD')
    const event = eventMap.get(dayKey)
    const statusLabel = event?.status
      ? `${event.status.charAt(0).toUpperCase()}${event.status.slice(1)}`
      : undefined
    const billLabel = event?.billName ? ` • ${event.billName}` : ''
    return {
      label: dayIndex >= 1 ? String(dayIndex) : '',
      status: event?.status,
      date: dayKey,
      isToday: dayIndex >= 1 && date.isSame(today, 'day'),
      tooltip: statusLabel
        ? `${date.format('DD MMM YYYY')} — ${statusLabel}${billLabel}`
        : undefined,
    }
  })

  return (
    <section className="panel calendar-panel">
      <div className="panel-header">
        <div>
          <h3>Payment calendar</h3>
        </div>
      </div>

      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => (
          <div key={label} className="calendar-weekday">
            {label}
          </div>
        ))}

        {cells.map((cell) => (
          <div
            key={cell.date}
            className={`calendar-day ${cell.status ?? ''} ${cell.isToday ? 'today' : ''}`}
            title={cell.tooltip}
          >
            {cell.label && <span>{cell.label}</span>}
            {cell.status && <span className={`calendar-dot ${cell.status}`} />}
          </div>
        ))}
      </div>

      <div className="calendar-legend">
        <div><span className="legend-dot paid" /> Paid</div>
        <div><span className="legend-dot overdue" /> Overdue</div>
        <div><span className="legend-dot reminder" /> Reminder</div>
        <div><span className="legend-dot upcoming" /> Upcoming</div>
      </div>
    </section>
  )
}
