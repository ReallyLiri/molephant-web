import { useState } from 'react'
import { LoaderCircle, Trash2, TriangleAlert, X } from 'lucide-react'
import { deleteEntry } from '../services/entryService'
import type { Entry } from '../types/entry'
import { Modal } from './Modal'

export function DeleteDialog({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setDeleting(true)
    setError(null)
    try {
      await deleteEntry(entry)
      onClose()
    } catch (deleteError) {
      console.error('Delete failed', deleteError)
      setError(deleteError instanceof Error ? deleteError.message : String(deleteError))
      setDeleting(false)
    }
  }

  return (
    <Modal onClose={deleting ? () => {} : onClose} label="מחיקה">
      <div className="flex w-[min(92vw,28rem)] flex-col items-center gap-5 rounded-xs bg-cream p-6 shadow-glow">
        <img src={entry.imageUrl} alt={entry.description} className="max-h-80 rounded-[2px] object-contain" />
        <p className="font-hand text-3xl text-cocoa">למחוק את התמונה?</p>
        {error && (
          <p className="flex items-center gap-2 text-sm text-berry">
            <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-all">{error}</span>
          </p>
        )}
        <div className="flex w-full gap-3">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-berry py-2.5 text-cream shadow-lantern transition hover:bg-cocoa disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? (
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            )}
            <span>מחיקה</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-parchment py-2.5 text-cocoa transition hover:bg-honey hover:text-night disabled:cursor-not-allowed disabled:opacity-60"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>ביטול</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
