import { Sparkles } from 'lucide-react'

export default function EmptyState() {
  return (
    <section className="ai-empty-state">
      <div className="ai-empty-illustration">
        <Sparkles size={32} />
      </div>
      <h3>No AI insights available.</h3>
      <p>The backend has not returned any AI recommendations yet.</p>
    </section>
  )
}
