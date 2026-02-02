'use client'

import {
  format,
  isSameDay
} from 'date-fns'
import { sv } from 'date-fns/locale'

import type { CalendarItem } from './calendar-types'
import { CalendarCell } from './calendar-cell'

/* -------------------------------------------------- */
/* Types                                              */
/* -------------------------------------------------- */

export interface CalendarDay {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  items: CalendarItem[]
}

interface MonthGridProps {
  days: CalendarDay[]
  onSelectDeal: (dealId: string) => void
}

/* -------------------------------------------------- */
/* Constants                                          */
/* -------------------------------------------------- */

const WEEKDAYS = Array.from({ length: 7 }).map((_, i) =>
  format(
    new Date(2024, 0, 1 + i),
    'EEE',
    { locale: sv }
  )
)

/* -------------------------------------------------- */
/* Component                                          */
/* -------------------------------------------------- */

export function MonthGrid({ days, onSelectDeal }: MonthGridProps) {
  console.log("DAYYYYS", days)
  return (
    <section className="rounded-xl border bg-background p-4">
      {/* Weekday header */}
      <div className="mb-2 grid grid-cols-7 gap-2">
        {WEEKDAYS.map(day => (
          <div
            key={day}
            className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map(day => (
          <CalendarCell
            key={format(day.date, 'yyyy-MM-dd')}
            day={day}
            onSelectDeal={onSelectDeal}
          />
        ))}
      </div>
    </section>
  )
}
