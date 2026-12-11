import { useMemo } from 'react'
import { CalendarArrowDown, CalendarArrowUp, CalendarRange, X } from 'lucide-react'
import { formatDisplayDate, parseDate, toDateString } from '../utils/dates'
import { Calendar } from './Calendar'
import { Popover } from './Popover'

export type SortOrder = 'desc' | 'asc'

interface GalleryControlsProps {
  sortOrder: SortOrder
  onSortOrderChange: (order: SortOrder) => void
  entryDates: string[]
  from: string
  to: string
  onRangeChange: (from: string, to: string) => void
}

const iconButton =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full lg:h-18 lg:w-18 text-cream/80 transition hover:bg-cream/10 hover:text-honey'

export function GalleryControls({
  sortOrder,
  onSortOrderChange,
  entryDates,
  from,
  to,
  onRangeChange,
}: GalleryControlsProps) {
  const days = useMemo(() => entryDates.map((date) => parseDate(date)!), [entryDates])
  const firstDay = days[0]
  const lastDay = days[days.length - 1]
  const sortLabel = sortOrder === 'desc' ? 'מהחדש לישן' : 'מהישן לחדש'
  const SortIcon = sortOrder === 'desc' ? CalendarArrowDown : CalendarArrowUp
  const hasRange = Boolean(from || to)

  return (
    <div className="relative z-20 mb-8 flex w-fit max-w-full items-center gap-1 rounded-full bg-night/40 px-2 py-1.5 shadow-lg backdrop-blur-sm sm:mb-10 lg:mb-14 lg:gap-2 lg:px-4 lg:py-3">
      <button
        type="button"
        title={sortLabel}
        aria-label={sortLabel}
        onClick={() => onSortOrderChange(sortOrder === 'desc' ? 'asc' : 'desc')}
        className={iconButton}
      >
        <SortIcon className="h-5 w-5 lg:h-10 lg:w-10" aria-hidden="true" />
      </button>
      <span className="mx-1 h-6 w-px bg-cream/20 lg:mx-2 lg:h-12" aria-hidden="true" />
      <Popover
        label="טווח תאריכים"
        buttonClassName={`flex h-9 items-center gap-2 rounded-full transition hover:bg-cream/10 lg:h-18 lg:gap-4 ${
          hasRange
            ? 'bg-cream/10 px-3 text-honey lg:px-6'
            : 'w-9 justify-center text-cream/80 hover:text-honey lg:w-18'
        }`}
        buttonContent={
          <>
            <CalendarRange className="h-5 w-5 shrink-0 lg:h-10 lg:w-10" aria-hidden="true" />
            {hasRange && (
              <span className="text-sm whitespace-nowrap text-cream lg:text-[1.75rem]">
                {formatDisplayDate(from) || '…'} – {formatDisplayDate(to) || '…'}
              </span>
            )}
          </>
        }
      >
        {() => (
          <Calendar
            mode="range"
            selected={hasRange ? { from: parseDate(from), to: parseDate(to) } : undefined}
            defaultMonth={parseDate(from) ?? lastDay}
            startMonth={firstDay}
            endMonth={lastDay}
            disabled={firstDay && lastDay ? [{ before: firstDay }, { after: lastDay }] : undefined}
            modifiers={{ hasEntries: days }}
            modifiersClassNames={{ hasEntries: 'rdp-has_entries' }}
            onSelect={(range) =>
              onRangeChange(range?.from ? toDateString(range.from) : '', range?.to ? toDateString(range.to) : '')
            }
          />
        )}
      </Popover>
      {hasRange && (
        <button type="button" title="ניקוי" aria-label="ניקוי" onClick={() => onRangeChange('', '')} className={iconButton}>
          <X className="h-4 w-4 lg:h-8 lg:w-8" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
