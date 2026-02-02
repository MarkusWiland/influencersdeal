'use client'

import { format, isBefore, startOfDay } from 'date-fns'
import { sv } from 'date-fns/locale'

import { cn } from '@/lib/utils'

import type { CalendarItem } from './calendar-types'
import { CalendarDay } from './calendar-month-grid'
import { CalendarItemRow } from './calendar-item-row'

interface CalendarCellProps {
  day: CalendarDay
  onSelectDeal?: (dealId: string) => void
}

export function CalendarCell({
  day,
  onSelectDeal
}: CalendarCellProps) {
  const today = startOfDay(new Date())

  const hasOverdue = day.items.some(
    i =>
      i.status === 'pending' &&
      isBefore(startOfDay(i.deadline), today)
  )

  return (
    <div
      className={cn(
        'min-h-[120px] rounded-lg border p-2 transition-colors',
        !day.isCurrentMonth && 'opacity-30',
        day.isToday && 'border-primary bg-primary/5',
        hasOverdue && !day.isToday && 'border-destructive/40'
      )}
    >
      {/* Day number */}
      <div className="mb-1 flex items-center justify-between">
        <span
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold',
            day.isToday &&
              'bg-primary text-primary-foreground'
          )}
        >
          {format(day.date, 'd', { locale: sv })}
        </span>

        {day.items.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {day.items.length}
          </span>
        )}
      </div>

      {/* Items */}
      <div className="space-y-1">
        {day.items.slice(0, 3).map(item => (
          <CalendarItemRow
            key={item.id}
            item={item}
            onClick={() =>
              onSelectDeal?.(item.dealId)
            }
          />
        ))}

        {day.items.length > 3 && (
          <div className="text-center text-xs text-muted-foreground">
            +{day.items.length - 3} fler
          </div>
        )}
      </div>
    </div>
  )
}
