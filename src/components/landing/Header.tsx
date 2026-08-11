import { Link } from 'react-router-dom'

export default function Header() {
  const monthlySavingsGoalPercent = 78

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 28px',
        background: '#ffffff',
        borderBottom: '1px solid #e8f5f0',
      }}
    >
      {/* LEFT: Logo + Wordmark */}
      <Link
        to="/dashboard"
        style={{ display: 'flex', alignItems: 'center', gap: '14px', textDecoration: 'none' }}
      >
        {/* Icon box */}
        <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="52" height="52" rx="12" fill="#1c3829" />
          {/* Rising bar chart */}
          <rect x="10" y="34" width="8" height="10" rx="2" fill="#4ade80" />
          <rect x="22" y="26" width="8" height="18" rx="2" fill="#4ade80" />
          <rect x="34" y="18" width="8" height="26" rx="2" fill="#4ade80" />
        </svg>

        {/* Wordmark */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <span
            style={{
              fontSize: '1.35rem',
              fontWeight: '800',
              color: '#1c3829',
              letterSpacing: '-0.4px',
              lineHeight: 1.1,
            }}
          >
            Nest Ledger
          </span>
          <span
            style={{
              fontSize: '0.65rem',
              fontWeight: '600',
              color: '#16a34a',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
            }}
          >
            Family Budget Tracker
          </span>
        </div>
      </Link>

      {/* RIGHT: Nest Status Widget */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: '#f0fdf4',
          padding: '8px 18px',
          borderRadius: '999px',
          border: '1px solid #bbf7d0',
        }}
      >
        {/* Circular progress ring */}
        <div style={{ position: 'relative', width: '36px', height: '36px' }}>
          <svg width="36" height="36" viewBox="0 0 36 36">
            <path
              fill="none"
              stroke="#dcfce7"
              strokeWidth="3.5"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              fill="none"
              stroke="#16a34a"
              strokeWidth="3.5"
              strokeDasharray={`${monthlySavingsGoalPercent}, 100`}
              strokeLinecap="round"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          {/* Bar chart icon centered in ring */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
          >
            <rect x="1" y="9"  width="3.5" height="5.5" rx="0.8" fill="#16a34a" />
            <rect x="6.25" y="5.5" width="3.5" height="9" rx="0.8" fill="#16a34a" />
            <rect x="11.5" y="2" width="3.5" height="12.5" rx="0.8" fill="#16a34a" />
          </svg>
        </div>

        {/* Label */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: '600',
              color: '#6b7280',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
            }}
          >
            Nest Status
          </span>
          <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#15803d' }}>
            {monthlySavingsGoalPercent}% Secured
          </span>
        </div>
      </div>
    </header>
  )
}
