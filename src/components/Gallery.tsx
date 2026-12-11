import { useEffect, useMemo, useState } from 'react'
import { CalendarX2, LoaderCircle, MoonStar, TriangleAlert } from 'lucide-react'
import { useAuth } from '../auth/authContext'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import { subscribeToEntries } from '../services/entryService'
import type { Entry } from '../types/entry'
import { DeleteDialog } from './DeleteDialog'
import { EntryCard } from './EntryCard'
import { EntryDialog } from './EntryDialog'
import { GalleryControls } from './GalleryControls'
import type { SortOrder } from './GalleryControls'
import { Lightbox } from './Lightbox'

export function Gallery() {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const { user } = useAuth()
  const [openEntryId, setOpenEntryId] = useState<string | null>(null)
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

  const openEntry = entries.find((entry) => entry.id === openEntryId)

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
      <div className="columns-1 gap-6 sm:columns-2 sm:gap-8 lg:columns-3 lg:gap-10">
        {visibleEntries.map((entry, index) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            index={index}
            onOpen={() => setOpenEntryId(entry.id)}
            onEdit={user ? () => setEditingEntry(entry) : undefined}
            onDelete={user ? () => setDeletingEntry(entry) : undefined}
          />
        ))}
      </div>
      {openEntry && <Lightbox entry={openEntry} onClose={() => setOpenEntryId(null)} />}
      {user && editingEntry && <EntryDialog entry={editingEntry} onClose={() => setEditingEntry(null)} />}
      {user && deletingEntry && <DeleteDialog entry={deletingEntry} onClose={() => setDeletingEntry(null)} />}
    </>
  )
}
