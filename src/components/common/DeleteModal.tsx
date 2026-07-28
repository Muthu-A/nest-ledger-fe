import { X } from 'lucide-react'

interface DeleteModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  label?: string
}

export default function DeleteModal({ open, onClose, onConfirm, label = 'this item' }: DeleteModalProps) {
  if (!open) return null

  return (
    <div className="modal-overlay">
      <div className="modal-panel delete-modal-panel">
        <div className="modal-header">
          <div>
            <h2>Confirm delete</h2>
            <p>Are you sure you want to remove {label}? This action cannot be undone.</p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="danger-btn" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
