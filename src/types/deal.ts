import { Deal, DealType, Deliverable, DeliverableStatus, TimelineEvent } from "@/generated/prisma"

// types/deal.ts
export type DealStatus =
  | 'inbox'
  | 'accepted'
  | 'in_production'
  | 'delivered'
  | 'awaiting_payment'
  | 'paid'
  | 'archived'



// ✅ använd denna
export type DealWithRelations = Deal & {
  deliverables: Deliverable[]
  timeline: TimelineEvent[]
}

export interface ParsedDealData {
  brand: string
  amount: number
  currency: string
  type: string
  platforms: string[]
  deadline: string | null
  notes: string | null
  deliverables: Array<{
    description: string
    platform: string
    deadline: string | null
  }>
  confidence: number
  rawText?: string
}


export interface CreateDealInput {
  brand: string
  platforms: string[]
  amount: number
  currency: string
  deadline: Date | null
  status: DealStatus
  type: DealType
  notes: string | null
  deliverables: {
    description: string
    platform: string
    deadline: Date | null
    status: DeliverableStatus
  }[]
}
