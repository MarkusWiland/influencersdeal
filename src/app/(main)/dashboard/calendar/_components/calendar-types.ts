import { DealStatus } from '@/generated/prisma'

export type CalendarItemType = 'deal' | 'deliverable'

export interface CalendarItem {
  id: string
  type: CalendarItemType

  dealId: string
  brand: string
  dealStatus: DealStatus

  description: string
  platform?: string

  deadline: Date
  status: 'pending' | 'done'

  amount?: number
  currency?: string
}
