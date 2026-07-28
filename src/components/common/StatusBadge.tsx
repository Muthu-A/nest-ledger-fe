interface StatusBadgeProps {
  status: 'upcoming' | 'paid' | 'overdue'
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const statusClass = {
    upcoming: 'status-pill upcoming',
    paid: 'status-pill paid',
    overdue: 'status-pill overdue',
  }[status.toLowerCase() as keyof typeof statusClass]

  return <span className={statusClass}>{status?.replace(/\b\w/g, (c) => c.toUpperCase())}</span>
}
