import { useState } from 'react'
import { LoaderCircle, Trash2, TriangleAlert } from 'lucide-react'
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
      <div className="flex w-[min(80vw,18rem)] flex-col items-center gap-4 rounded-xs bg-cream p-5 shadow-glow">
        <img src={entry.imageUrl} alt={entry.description} className="max-h-48 rounded-[2px] object-contain" />
        {error && (
          <p className="flex items-center gap-2 text-sm text-berry">
            <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-all">{error}</span>
          </p>
        )}
        <button
          type="button"
          title="מחיקה"
          aria-label="מחיקה"
          onClick={handleDelete}
          disabled={deleting}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-berry text-cream shadow-lantern transition hover:bg-cocoa disabled:cursor-not-allowed disabled:opacity-60"
        >
          {deleting ? (
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </Modal>
  )
}
