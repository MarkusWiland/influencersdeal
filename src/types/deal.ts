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
