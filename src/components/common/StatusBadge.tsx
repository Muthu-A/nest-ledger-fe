import { useTranslation } from "react-i18next";

interface StatusBadgeProps {
  status: 'upcoming' | 'paid' | 'overdue'
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation();
  const statusLabel = {
    upcoming: t('bills.upcoming'),
    paid: t('bills.paid'),
    overdue: t('bills.overdue'),
  }[status.toLowerCase() as keyof typeof statusLabel]

  const statusClass = {
    upcoming: 'status-pill upcoming',
    paid: 'status-pill paid',
    overdue: 'status-pill overdue',
  }[status.toLowerCase() as keyof typeof statusClass]

  return <span className={statusClass}>{statusLabel}</span>
}
