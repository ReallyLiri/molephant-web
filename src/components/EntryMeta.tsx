import { Brush, CalendarDays, MapPin } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Entry } from '../types/entry'

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('he-IL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const sizes = {
  card: { text: 'text-lg gap-x-4', gap: 'gap-1.5', icon: 'h-5.25 w-5.25' },
  modal: { text: 'text-2xl gap-x-6', gap: 'gap-2', icon: 'h-7 w-7' },
}

type MetaSize = keyof typeof sizes

function MetaItem({ icon: Icon, label, value, size }: { icon: LucideIcon; label: string; value: string; size: MetaSize }) {
  return (
    <span className={`inline-flex items-center ${sizes[size].gap}`} title={label}>
      <Icon className={`${sizes[size].icon} shrink-0 text-ember`} aria-label={label} />
      <span className="truncate">{value}</span>
    </span>
  )
}

export function EntryMeta({ entry, size }: { entry: Entry; size: MetaSize }) {
  return (
    <div className={`flex flex-wrap items-center gap-y-1 font-semibold text-cocoa/70 ${sizes[size].text}`}>
      {entry.date && <MetaItem icon={CalendarDays} label="תאריך" value={formatDate(entry.date)} size={size} />}
      {entry.location && <MetaItem icon={MapPin} label="מיקום" value={entry.location} size={size} />}
      {entry.creator && <MetaItem icon={Brush} label="יוצר" value={entry.creator} size={size} />}
    </div>
  )
}
