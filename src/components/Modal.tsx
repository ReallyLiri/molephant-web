import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export function Modal({
  onClose,
  children,
  label,
  dismissible = true,
}: {
  onClose: () => void
  children: ReactNode
  label: string
  dismissible?: boolean
}) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose, dismissible])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-night/75 p-4 backdrop-blur-sm"
      onClick={dismissible ? onClose : undefined}
    >
      {dismissible && (
      <button
        type="button"
        title="סגירה"
        aria-label="סגירה"
        onClick={onClose}
        className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-cream/80 transition hover:bg-cream/10 hover:text-honey"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>
      )}
      <div onClick={(event) => event.stopPropagation()} className="my-auto">
        {children}
      </div>
    </div>
  )
}
