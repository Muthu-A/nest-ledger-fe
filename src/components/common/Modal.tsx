import type { ReactNode, CSSProperties } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  modalStyle?: CSSProperties
  contentStyle?: CSSProperties
}

export default function Modal({ title, onClose, children, modalStyle, contentStyle }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={modalStyle} onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p style={{ color: "var(--ink)" }} className="eyebrow">{title}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-content" style={contentStyle}>{children}</div>
      </div>
    </div>
  )
}
