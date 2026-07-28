interface BillCardProps {
  label: string
  value: string
  details: string
}

export default function BillCard({ label, value, details }: BillCardProps) {
  return (
    <article className="modern-card bill-summary-card">
      <span className="modern-card-label">{label}</span>
      <h3>{value}</h3>
      <p className="text-muted">{details}</p>
    </article>
  )
}
