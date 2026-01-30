'use client'

import type { DealType } from '@/generated/prisma'

import { DEAL_TYPE_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface DealTypeBadgeProps {
  type: DealType
  size?: 'sm' | 'md'
  className?: string
}

export function DealTypeBadge({ type, size = 'sm', className }: DealTypeBadgeProps) {
  const config = DEAL_TYPE_CONFIG[type]
  const Icon = config.icon

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        size === 'sm' && 'px-2.5 py-0.5 text-xs',
        size === 'md' && 'px-3 py-1 text-sm',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <Icon className={cn(size === 'sm' ? 'h-3 w-3' : 'h-4 w-4')} />
      {config.label}
    </span>
  )
}
