import { DayPicker } from '@daypicker/react'
import type { DayPickerProps } from '@daypicker/react'
import { he } from '@daypicker/react/locale'
import '@daypicker/react/style.css'

const startMonth = new Date(2020, 0)
const endMonth = new Date(new Date().getFullYear() + 1, 11)

export function Calendar(props: DayPickerProps) {
  return (
    <DayPicker
      locale={he}
      dir="rtl"
      captionLayout="dropdown"
      startMonth={startMonth}
      endMonth={endMonth}
      showOutsideDays
      className="rounded-xs bg-cream p-3 text-cocoa shadow-glow"
      {...props}
    />
  )
}
