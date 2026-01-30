import { Deal, Deliverable, TimelineEvent } from "@/generated/prisma"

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
