import { Bell } from 'lucide-react'
import { formatDate } from '../../utils/helpers'

export default function ReminderCard({ reminder, variant = 0 }: any) {
  return (
    <div className={`reminder-card variant-${variant}`}>
      <div className="reminder-card-icon">
        <Bell size={18} />
      </div>
      <div className="reminder-card-content">
        <strong>{reminder?.billId?.title || reminder?.billName}</strong>
        <span>{'Notification'} · {reminder.reminderTime}</span>
      </div>
      <div className="reminder-card-meta">
        <span>₹{reminder?.billId?.amount?.toLocaleString()}</span>
        <span>{formatDate(reminder?.billId?.dueDate || reminder?.dueDate)}</span>
      </div>
    </div>
  )
}
