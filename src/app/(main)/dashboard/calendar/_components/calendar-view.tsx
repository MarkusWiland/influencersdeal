'use client'

import { useMemo, useState } from 'react'
import { isSameMonth } from 'date-fns'

import type { DealWithRelations } from '@/types/deal'
import { useDealStore } from '@/store/use-deal-store'

import {
  buildCalendarItems,
  buildMonthGrid,
  getOverdue,
  getUpcoming
} from './calendar-utils'

import { CalendarHeader } from './calendar-header'
import { MonthGrid } from './calendar-month-grid'
import { CalendarSummary } from './calendar-summary'

interface Props {
  deals: DealWithRelations[]
}

export function CalendarView({ deals }: Props) {
  const [month, setMonth] = useState(() => new Date())
  const openDeal = useDealStore(s => s.openDeal)

  /* ---------------------------------------------
   * Deriverad data (EN källa)
   * --------------------------------------------- */

  const items = useMemo(
    () => buildCalendarItems(deals),
    [deals]
  )

  const days = useMemo(
    () => buildMonthGrid(month, items),
    [month, items]
  )

  const overdue = useMemo(
    () => getOverdue(items),
    [items]
  )

  const upcoming = useMemo(
    () => getUpcoming(items),
    [items]
  )

  /* ---------------------------------------------
   * Handlers
   * --------------------------------------------- */

  const handleSelectDeal = (dealId: string) => {
    const deal = deals.find(d => d.id === dealId)
    if (deal) openDeal(deal)
  }

  /* ---------------------------------------------
   * Render
   * --------------------------------------------- */

  return (
    <div className="space-y-6">
      <CalendarHeader
        month={month}
        onPrev={() =>
          setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1))
        }
        onNext={() =>
          setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1))
        }
      />

      <div className="grid grid-cols-[1fr_340px] gap-6">
        <MonthGrid
          days={days}
          onSelectDeal={handleSelectDeal}
        />
      </div>

      <CalendarSummary
        overdue={overdue}
        upcoming={upcoming}
        monthItems={items.filter(i =>
          isSameMonth(i.deadline, month)
        )}
        onSelectDeal={handleSelectDeal}
      />
    </div>
  )
}
