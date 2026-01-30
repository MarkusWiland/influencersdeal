import { DealStatus } from '@/generated/prisma'

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = {
  inbox: 'Inkorg',
  accepted: 'Accepterad',
  in_production: 'Under produktion',
  delivered: 'Levererad',
  awaiting_payment: 'Väntar betalning',
  paid: 'Betald',
  archived: 'Arkiverad'
}
