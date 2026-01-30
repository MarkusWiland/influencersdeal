import type { LucideIcon } from 'lucide-react'
import {
  Inbox,
  CheckCircle2,
  Loader2,
  Send,
  Clock,
  CreditCard,
  Archive,
  DollarSign,
  Gift,
  Percent,
  Link
} from 'lucide-react'
import { DealStatus, DealType } from '@/generated/prisma'

/* -------------------------------------------------- */
// STATUS CONFIG
/* -------------------------------------------------- */

interface StatusConfig {
  label: string
  icon: LucideIcon
  bg: string
  text: string
  border: string
}

export const STATUS_CONFIG: Record<DealStatus, StatusConfig> = {
  [DealStatus.inbox]: {
    label: 'Inkorg',
    icon: Inbox,
    bg: 'bg-slate-500/15',
    text: 'text-slate-500',
    border: 'border-slate-500/30'
  },
  [DealStatus.accepted]: {
    label: 'Accepterad',
    icon: CheckCircle2,
    bg: 'bg-blue-500/15',
    text: 'text-blue-500',
    border: 'border-blue-500/30'
  },
  [DealStatus.in_production]: {
    label: 'Under produktion',
    icon: Loader2,
    bg: 'bg-amber-500/15',
    text: 'text-amber-500',
    border: 'border-amber-500/30'
  },
  [DealStatus.delivered]: {
    label: 'Levererad',
    icon: Send,
    bg: 'bg-purple-500/15',
    text: 'text-purple-500',
    border: 'border-purple-500/30'
  },
  [DealStatus.awaiting_payment]: {
    label: 'Väntar betalning',
    icon: Clock,
    bg: 'bg-pink-500/15',
    text: 'text-pink-500',
    border: 'border-pink-500/30'
  },
  [DealStatus.paid]: {
    label: 'Betald',
    icon: CreditCard,
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-500',
    border: 'border-emerald-500/30'
  },
  [DealStatus.archived]: {
    label: 'Arkiverad',
    icon: Archive,
    bg: 'bg-gray-500/15',
    text: 'text-gray-500',
    border: 'border-gray-500/30'
  }
}

/* -------------------------------------------------- */
// DEAL TYPE CONFIG
/* -------------------------------------------------- */

interface DealTypeConfig {
  label: string
  icon: LucideIcon
  bg: string
  text: string
  border: string
}

export const DEAL_TYPE_CONFIG: Record<DealType, DealTypeConfig> = {
  [DealType.paid]: {
    label: 'Betald',
    icon: DollarSign,
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-500',
    border: 'border-emerald-500/30'
  },
  [DealType.gifted]: {
    label: 'Gåva',
    icon: Gift,
    bg: 'bg-purple-500/15',
    text: 'text-purple-500',
    border: 'border-purple-500/30'
  },
  [DealType.commission]: {
    label: 'Provision',
    icon: Percent,
    bg: 'bg-blue-500/15',
    text: 'text-blue-500',
    border: 'border-blue-500/30'
  },
  [DealType.affiliate]: {
    label: 'Affiliate',
    icon: Link,
    bg: 'bg-amber-500/15',
    text: 'text-amber-500',
    border: 'border-amber-500/30'
  }
}

/* -------------------------------------------------- */
// PLATFORMS & CURRENCIES
/* -------------------------------------------------- */

export const PLATFORMS = [
  'instagram',
  'youtube',
  'tiktok',
  'twitch',
  'twitter',
  'other'
] as const

export const CURRENCIES = ['SEK', 'EUR', 'USD'] as const

export type Platform = (typeof PLATFORMS)[number]
export type Currency = (typeof CURRENCIES)[number]