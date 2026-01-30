'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Clock, Archive } from 'lucide-react'
import React from 'react'

/**
 * Om du använder Prisma enums:
 * import { DealStatus } from '@/generated/prisma'
 *
 * Annars använd unionen nedan.
 */
export type DealStatus =
  | 'inbox'
  | 'accepted'
  | 'in_production'
  | 'delivered'
  | 'awaiting_payment'
  | 'paid'
  | 'archived'

interface RecentDealProps {
  brand: string
  amount: string
  status: DealStatus
  icon: React.ReactNode
  onClick?: () => void
}

/* -------------------------------- helpers -------------------------------- */

const STATUS_CONFIG: Record<
  DealStatus,
  {
    label: string
    icon?: React.ReactNode
    badgeVariant?: 'secondary' | 'default' | 'destructive' | 'outline'
    textClass?: string
  }
> = {
  inbox: { label: 'Inkorg' },
  accepted: { label: 'Accepterad' },
  in_production: { label: 'Under produktion' },
  delivered: { label: 'Levererad' },
  awaiting_payment: {
    label: 'Väntar betalning',
    icon: <Clock className="h-3.5 w-3.5" />,
    badgeVariant: 'destructive'
  },
  paid: { label: 'Betald' },
  archived: {
    label: 'Arkiverad',
    icon: <Archive className="h-3.5 w-3.5" />,
    textClass: 'text-muted-foreground'
  }
}

/* -------------------------------- component -------------------------------- */

export function RecentDeal({
  brand,
  amount,
  status,
  icon,
  onClick
}: RecentDealProps) {
  const cfg = STATUS_CONFIG[status]

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={cn(
        'cursor-pointer transition-colors',
        'hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      )}
    >
      <CardContent className="flex items-center justify-between gap-4 p-3">
        {/* LEFT */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-12 w-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
            {icon}
          </div>

          <div className="min-w-0">
            <div className="font-medium text-sm truncate">{brand}</div>
            <div className="text-xs text-muted-foreground truncate">
              {amount}
            </div>
          </div>
        </div>

        {/* RIGHT – STATUS */}
        <div className="flex items-center gap-2 shrink-0">
          {cfg.icon && (
            <span className="text-muted-foreground">{cfg.icon}</span>
          )}

          <Badge
            variant={cfg.badgeVariant ?? 'secondary'}
            className={cn(cfg.textClass)}
          >
            {cfg.label}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}


interface StatCardProps {
  title: string
  value: string
  icon: React.ReactNode
  onClick?: () => void
}

export function StatCard({
  title,
  value,
  icon,
  onClick
}: StatCardProps) {
  return (
    <Card
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={cn(
        'transition-colors',
        onClick && 'cursor-pointer hover:bg-muted'
      )}
    >
      <CardContent className="pt-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          {icon}
        </div>

        <div className="min-w-0">
          <div className="text-sm text-muted-foreground">
            {title}
          </div>
          <div className="text-2xl font-bold truncate">
            {value}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


interface DeadlineItemProps {
  brand: string
  label: string
  days: number // negativ = sen, 0 = idag, positiv = kvar
  icon?: React.ReactNode
  onClick?: () => void
}

function getDeadlineBadge(days: number) {
  if (days < 0) {
    return {
      label: `${Math.abs(days)}d sen`,
      variant: 'destructive' as const
    }
  }

  if (days === 0) {
    return {
      label: 'Idag',
      variant: 'secondary' as const
    }
  }

  if (days <= 3) {
    return {
      label: `${days}d`,
      variant: 'secondary' as const
    }
  }

  return null
}

export function DeadlineItem({
  brand,
  label,
  days,
  icon,
  onClick
}: DeadlineItemProps) {
  const badge = getDeadlineBadge(days)

  return (
    <Card
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={cn(
        'p-3 transition-colors',
        onClick && 'cursor-pointer hover:bg-muted'
      )}
    >
      <div className="flex items-center justify-between gap-4">
        {/* LEFT */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            {icon ?? <Clock className="h-4 w-4 text-primary" />}
          </div>

          <div className="min-w-0">
            <div className="font-medium text-sm truncate">
              {brand}
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {label}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        {badge && (
          <Badge variant={badge.variant} className="shrink-0">
            {badge.label}
          </Badge>
        )}
      </div>
    </Card>
  )
}
