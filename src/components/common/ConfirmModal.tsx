import Modal from './Modal'

type Props = {
  open: boolean
  title?: string
  message?: string
  onCancel: () => void
  onConfirm: () => void
  modalStyle?: React.CSSProperties
}

export default function ConfirmModal({ open, title = 'Confirm', message, onCancel, onConfirm, modalStyle }: Props) {
  if (!open) return null
  return (
    <Modal title={title} onClose={onCancel} modalStyle={modalStyle} contentStyle={{ padding: '1rem' }}>
      <div className="space-y-4">
        <p>{message}</p>
        <div className="flex justify-end space-x-2">
          <button className="button secondary" onClick={onCancel}>Cancel</button>
          <button className="button danger" onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </Modal>
  )
}
