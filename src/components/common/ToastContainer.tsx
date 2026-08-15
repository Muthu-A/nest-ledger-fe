import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { dismissToast, getToastQueue, subscribeToToasts, type ToastType } from '../../lib/toast'

const palette: Record<ToastType, { icon: typeof CheckCircle2; accent: string; soft: string; border: string }> = {
  success: {
    icon: CheckCircle2,
    accent: '#16a34a',
    soft: 'rgba(22, 163, 74, 0.12)',
    border: 'rgba(22, 163, 74, 0.28)',
  },
  error: {
    icon: XCircle,
    accent: '#dc2626',
    soft: 'rgba(220, 38, 38, 0.12)',
    border: 'rgba(220, 38, 38, 0.28)',
  },
  info: {
    icon: Info,
    accent: '#2563eb',
    soft: 'rgba(37, 99, 235, 0.12)',
    border: 'rgba(37, 99, 235, 0.28)',
  },
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState(getToastQueue())

  useEffect(() => {
    const unsubscribe = subscribeToToasts(() => {
      setToasts(getToastQueue())
    })

    return unsubscribe
  }, [])

  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        pointerEvents: 'none',
        width: 'min(420px, calc(100vw - 24px))',
        alignItems: 'stretch',
      }}
    >
      {toasts.map((toastItem) => {
        const config = palette[toastItem.type]
        const Icon = config.icon

        return (
          <div
            key={toastItem.id}
            style={{
              pointerEvents: 'auto',
              minWidth: 320,
              maxWidth: 380,
              background: '#fff',
              borderRadius: 14,
              border: `1px solid ${config.border}`,
              boxShadow: '0 18px 45px rgba(15, 23, 42, 0.14)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px 14px',
              backgroundColor: config.soft,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: config.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0,
              }}
            >
              <Icon size={18} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  color: '#111827',
                  fontSize: 14,
                  lineHeight: 1.4,
                }}
              >
                {toastItem.title}
              </div>
              {toastItem.description && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 12,
                    lineHeight: 1.5,
                    color: '#374151',
                  }}
                >
                  {toastItem.description}
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toastItem.id)}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#6b7280',
                cursor: 'pointer',
                padding: 4,
                marginTop: 2,
              }}
            >
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
