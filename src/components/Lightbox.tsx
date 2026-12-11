import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Entry } from '../types/entry'
import { EntryMeta } from './EntryMeta'
import { LoadingImage } from './LoadingImage'
import { Modal } from './Modal'

const navButton =
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-cream/80 bg-night/70 text-cream shadow-lantern transition hover:border-honey hover:bg-honey hover:text-night sm:h-16 sm:w-16'

export function Lightbox({
  entry,
  onClose,
  onPrev,
  onNext,
  descending,
}: {
  entry: Entry
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
  descending: boolean
}) {
  const prevLabel = descending ? 'הבא' : 'הקודם'
  const nextLabel = descending ? 'הקודם' : 'הבא'

  return (
    <Modal onClose={onClose} label={entry.description || 'תמונה'}>
      <div className="flex items-center gap-2 sm:gap-4">
        {onPrev ? (
          <button type="button" title={prevLabel} aria-label={prevLabel} onClick={onPrev} className={navButton}>
            <ChevronRight className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={2.5} aria-hidden="true" />
          </button>
        ) : (
          <span className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" aria-hidden="true" />
        )}
        <figure className="knit max-w-[calc(92vw-7rem)] rounded-xs p-3 pb-5 shadow-glow lg:max-w-5xl">
          <LoadingImage
            key={entry.id}
            src={entry.imageUrl}
            alt={entry.description}
            className="max-h-[75vh] w-auto rounded-[2px] object-contain"
            placeholderClassName="h-[60vh] w-[min(85vw,60vh)]"
          />
          <figcaption className="mt-4 space-y-2 px-1">
            {entry.description && (
              <p className="whitespace-pre-line font-hand text-3xl leading-8 text-cocoa">{entry.description}</p>
            )}
            <EntryMeta entry={entry} size="modal" />
          </figcaption>
        </figure>
        {onNext ? (
          <button type="button" title={nextLabel} aria-label={nextLabel} onClick={onNext} className={navButton}>
            <ChevronLeft className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={2.5} aria-hidden="true" />
          </button>
        ) : (
          <span className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" aria-hidden="true" />
        )}
      </div>
    </Modal>
  )
}
