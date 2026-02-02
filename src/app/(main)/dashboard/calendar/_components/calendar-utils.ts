import { addDays, startOfDay, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameDay, isSameMonth, isToday } from 'date-fns'
import type { DealWithRelations } from '@/types/deal'
import { CalendarItem } from './calendar-types'


export function buildCalendarItems(deals: DealWithRelations[]): CalendarItem[] {
  return deals.flatMap(deal => {
    const items: CalendarItem[] = []

    if (deal.deadline) {
      items.push({
        id: `deal-${deal.id}`,
        type: 'deal',
        dealId: deal.id,
        brand: deal.brand,
        dealStatus: deal.status,
        description: 'Deal deadline',
        deadline: new Date(deal.deadline),
        status: ['paid', 'archived'].includes(deal.status) ? 'done' : 'pending',
        amount: deal.amount,
        currency: deal.currency
      })
    }

    for (const d of deal.deliverables ?? []) {
      if (!d.deadline) continue

      items.push({
        id: d.id,
        type: 'deliverable',
        dealId: deal.id,
        brand: deal.brand,
        dealStatus: deal.status,
        description: d.description,
        platform: d.platform,
        deadline: new Date(d.deadline),
        status: d.status === 'done' ? 'done' : 'pending'
      })
    }

    return items
  })
}

export function buildMonthGrid(month: Date, items: CalendarItem[]) {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })

  const days = []
  let current = start

  while (current <= end) {
    days.push({
      date: current,
      isCurrentMonth: isSameMonth(current, month),
      isToday: isToday(current),
      items: items.filter(i => isSameDay(i.deadline, current))
    })
    current = addDays(current, 1)
  }

  return days
}

export const getUpcoming = (items: CalendarItem[]) => {
  const today = startOfDay(new Date())
  const weekEnd = addDays(today, 7)

  return items.filter(
    i => i.status === 'pending' && i.deadline >= today && i.deadline <= weekEnd
  )
}

export const getOverdue = (items: CalendarItem[]) => {
  const today = startOfDay(new Date())
  return items.filter(i => i.status === 'pending' && i.deadline < today)
}
