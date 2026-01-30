import { DealStatus } from '@/generated/prisma'
import type { DealWithRelations } from '@/types/deal'

export interface GroupedDeals {
  inbox: DealWithRelations[]
  active: DealWithRelations[]
  completed: DealWithRelations[]
}

const ACTIVE_STATUSES: DealStatus[] = [
  DealStatus.accepted,
  DealStatus.in_production,
  DealStatus.delivered,
  DealStatus.awaiting_payment
]

const COMPLETED_STATUSES: DealStatus[] = [
  DealStatus.paid,
  DealStatus.archived
]

export function groupDealsByStatus(deals: DealWithRelations[]): GroupedDeals {
  const groups: GroupedDeals = {
    inbox: [],
    active: [],
    completed: []
  }

  for (const deal of deals) {
    if (deal.status === DealStatus.inbox) {
      groups.inbox.push(deal)
    } else if (ACTIVE_STATUSES.includes(deal.status)) {
      groups.active.push(deal)
    } else if (COMPLETED_STATUSES.includes(deal.status)) {
      groups.completed.push(deal)
    }
  }

  return groups
}