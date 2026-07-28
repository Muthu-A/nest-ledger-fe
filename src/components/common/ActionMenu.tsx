import { useEffect, useRef, useState } from 'react'
import { MoreVertical } from 'lucide-react'

interface ActionMenuProps {
  open: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onMarkPaid: () => void
  onSkip: () => void
  onDuplicate: () => void
}

export default function ActionMenu({
  open,
  onToggle,
  onEdit,
  onDelete,
  onMarkPaid,
  onSkip,
  onDuplicate,
}: ActionMenuProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null)

  const handleToggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setPopoverPos({
        top: rect.bottom + 10,
        left: rect.right - 150,
      })
    } else {
      setPopoverPos(null)
    }
    onToggle()
  }

  useEffect(() => {
    if (!open) {
      setPopoverPos(null)
    }
  }, [open])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        open &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        !buttonRef.current?.contains(event.target as Node)
      ) {
        onToggle()
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open, onToggle])

  return (
    <div className="action-menu">
      <button
        ref={buttonRef}
        type="button"
        className="action-menu-button"
        onClick={handleToggle}
      >
        <MoreVertical size={18} style={{color:'black'}}/>
      </button>
      {open && popoverPos && (
        <div
          ref={popoverRef}
          className="action-menu-popover"
          style={{
            top: `${popoverPos.top}px`,
            left: `${popoverPos.left}px`,
          }}
        >
          <button type="button" onClick={() => { onToggle(); onEdit(); }}>
            Edit
          </button>
          <button type="button" onClick={() => { onToggle(); onMarkPaid(); }}>
            Mark Paid
          </button>
          {/* <button type="button" onClick={() => { onToggle(); onSkip(); }}>
            Skip
          </button> */}
          {/* <button type="button" onClick={() => { onToggle(); onDuplicate(); }}>
            Duplicate
          </button> */}
          <button type="button" onClick={() => { onToggle(); onDelete(); }}>
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
