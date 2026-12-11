import type { Entry } from '../types/entry'
import { EntryMeta } from './EntryMeta'
import { LoadingImage } from './LoadingImage'
import { Modal } from './Modal'

export function Lightbox({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  return (
    <Modal onClose={onClose} label={entry.description || 'תמונה'}>
      <figure className="knit max-w-[92vw] rounded-xs p-3 pb-5 shadow-glow lg:max-w-5xl">
        <LoadingImage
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
    </Modal>
  )
}
