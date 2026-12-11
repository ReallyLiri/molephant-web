import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { CalendarX2, LoaderCircle, MoonStar, TriangleAlert } from 'lucide-react'
import { useAuth } from '../auth/authContext'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import { useOpenEntryId } from '../hooks/useOpenEntryId'
import { subscribeToEntries } from '../services/entryService'
import type { Entry } from '../types/entry'
import { DeleteDialog } from './DeleteDialog'
import { EntryCard } from './EntryCard'
import { EntryDialog } from './EntryDialog'
import { GalleryControls } from './GalleryControls'
import type { SortOrder } from './GalleryControls'
import { Lightbox } from './Lightbox'

const columnQueries = ['(min-width: 1024px)', '(min-width: 640px)']

function subscribeToColumnCount(onChange: () => void) {
  const lists = columnQueries.map((query) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener('change', onChange))
  return () => lists.forEach((list) => list.removeEventListener('change', onChange))
}

function getColumnCount() {
  if (window.matchMedia(columnQueries[0]).matches) return 3
  if (window.matchMedia(columnQueries[1]).matches) return 2
  return 1
}

export function Gallery() {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const { user } = useAuth()
  const { openEntryId, open: openImage, replace: replaceImage, close: closeImage } = useOpenEntryId()
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null)
  const [deletingEntry, setDeletingEntry] = useState<Entry | null>(null)
  const [sortOrder, setSortOrder] = useLocalStorageState<SortOrder>('molephant.sortOrder', 'desc')
  const [from, setFrom] = useLocalStorageState('molephant.from', '')
  const [to, setTo] = useLocalStorageState('molephant.to', '')

  const visibleEntries = useMemo(() => {
    if (!entries) return []
    const direction = sortOrder === 'desc' ? -1 : 1
    return entries
      .filter((entry) => (!from || entry.date >= from) && (!to || entry.date <= to))
      .sort((a, b) => a.date.localeCompare(b.date) * direction)
  }, [entries, sortOrder, from, to])

  const columnCount = useSyncExternalStore(subscribeToColumnCount, getColumnCount)

  const columns = useMemo(() => {
    const result: { entry: Entry; index: number }[][] = Array.from({ length: columnCount }, () => [])
    visibleEntries.forEach((entry, index) => result[index % columnCount].push({ entry, index }))
    return result
  }, [visibleEntries, columnCount])

  const entryDates = useMemo(() => [...new Set((entries ?? []).map((entry) => entry.date))].sort(), [entries])

  useEffect(
    () =>
      subscribeToEntries(
        (next) => {
          setEntries(next)
          setError(null)
        },
        (subscriptionError) => {
          console.error('Failed to load entries', subscriptionError)
          setError(subscriptionError)
        },
      ),
    [],
  )

  if (error) {
    return (
      <div className="flex justify-center py-32 text-blush" title={error.message}>
        <TriangleAlert className="h-10 w-10" aria-label="שגיאה" />
      </div>
    )
  }

  if (!entries) {
    return (
      <div className="flex justify-center py-32 text-honey">
        <LoaderCircle className="h-10 w-10 animate-spin" aria-label="טוען" />
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-32 text-honey">
        <span className="animate-flicker flex h-24 w-24 items-center justify-center rounded-full bg-honey/10 shadow-lantern">
          <MoonStar className="h-12 w-12" aria-hidden="true" />
        </span>
        <p className="glow-text font-hand text-3xl text-cream/90">בקרוב…</p>
      </div>
    )
  }

  const openIndex = visibleEntries.findIndex((entry) => entry.id === openEntryId)
  const openEntry = openIndex === -1 ? entries.find((entry) => entry.id === openEntryId) : visibleEntries[openIndex]
  const prevEntry = openIndex > 0 ? visibleEntries[openIndex - 1] : undefined
  const nextEntry = openIndex === -1 ? undefined : visibleEntries[openIndex + 1]

  return (
    <>
      <GalleryControls
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        entryDates={entryDates}
        from={from}
        to={to}
        onRangeChange={(nextFrom, nextTo) => {
          setFrom(nextFrom)
          setTo(nextTo)
        }}
      />
      {visibleEntries.length === 0 && (
        <div className="flex justify-center py-24 text-cream/50">
          <CalendarX2 className="h-12 w-12" aria-label="אין תוצאות" />
        </div>
      )}
      <div className="flex items-start gap-6 sm:gap-8 lg:gap-10">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="min-w-0 flex-1">
            {column.map(({ entry, index }) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                index={index}
                onOpen={() => openImage(entry.id)}
                onEdit={user ? () => setEditingEntry(entry) : undefined}
                onDelete={user ? () => setDeletingEntry(entry) : undefined}
              />
            ))}
          </div>
        ))}
      </div>
      {openEntry && (
        <Lightbox
          entry={openEntry}
          onClose={closeImage}
          onPrev={prevEntry ? () => replaceImage(prevEntry.id) : undefined}
          onNext={nextEntry ? () => replaceImage(nextEntry.id) : undefined}
          descending={sortOrder === 'desc'}
        />
      )}
      {user && editingEntry && <EntryDialog entry={editingEntry} onClose={() => setEditingEntry(null)} />}
      {user && deletingEntry && <DeleteDialog entry={deletingEntry} onClose={() => setDeletingEntry(null)} />}
    </>
  )
}
