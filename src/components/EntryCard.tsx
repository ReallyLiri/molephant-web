import { Pencil, Trash2 } from 'lucide-react'
import type { Entry } from '../types/entry'
import { LoadingImage } from './LoadingImage'
import { EntryMeta } from './EntryMeta'

const tilts = ['-rotate-1', 'rotate-1', 'rotate-0', 'rotate-[1.5deg]', '-rotate-[1.5deg]']

const actionButton =
  'flex h-9 w-9 items-center justify-center rounded-full bg-night/70 text-cream backdrop-blur-sm transition hover:bg-ember'

interface EntryCardProps {
  entry: Entry
  index: number
  onOpen: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export function EntryCard({ entry, index, onOpen, onEdit, onDelete }: EntryCardProps) {
  return (
    <figure
      className={`knit group relative mb-6 break-inside-avoid sm:mb-8 lg:mb-10 rounded-xs p-3 pb-4 shadow-glow transition duration-300 hover:z-10 hover:rotate-0 hover:scale-[1.02] ${tilts[index % tilts.length]}`}
    >
      <span
        className="plaid absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 rounded-[2px] opacity-90 shadow-sm"
        aria-hidden="true"
      />
      <button type="button" onClick={onOpen} className="block w-full overflow-hidden rounded-[2px]">
        <LoadingImage
          src={entry.imageUrl}
          alt={entry.description}
          className="w-full object-cover group-hover:brightness-110"
          placeholderClassName="aspect-square w-full"
        />
      </button>
      {onEdit && onDelete && (
        <div className="absolute end-5 top-5 flex gap-2 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button type="button" title="עריכה" aria-label="עריכה" onClick={onEdit} className={actionButton}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" title="מחיקה" aria-label="מחיקה" onClick={onDelete} className={actionButton}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <figcaption className="mt-3 space-y-1.5 px-1">
        {entry.description && (
          <p className="line-clamp-3 font-hand text-2xl leading-6 text-cocoa">{entry.description}</p>
        )}
        <EntryMeta entry={entry} size="card" />
      </figcaption>
    </figure>
  )
}
