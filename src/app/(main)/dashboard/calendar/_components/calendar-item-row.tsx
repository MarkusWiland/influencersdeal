'use client'

import { isBefore, startOfDay } from 'date-fns'
import { Star, Check } from 'lucide-react'

import { cn } from '@/lib/utils'
import { STATUS_CONFIG } from '@/lib/constants'
import { PlatformIcon } from '@/app/(main)/dashboard/deals/_components/plats-form-icon'

import type { CalendarItem } from './calendar-types'

interface CalendarItemRowProps {
  item: CalendarItem
  onClick?: () => void
}

export function CalendarItemRow({
  item,
  onClick
}: CalendarItemRowProps) {
  const today = startOfDay(new Date())

  const isOverdue =
    item.status === 'pending' &&
    isBefore(startOfDay(item.deadline), today)

  const isDone = item.status === 'done'
  const isDeal = item.type === 'deal'

  const statusCfg =
    STATUS_CONFIG[item.dealStatus] ??
    STATUS_CONFIG.inbox

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-1.5 truncate rounded px-2 py-1 text-xs transition',
        'hover:opacity-90 hover:scale-[1.02]',
        isDone && 'bg-emerald-500 text-white',
        isOverdue && 'bg-destructive text-destructive-foreground',
        !isDone &&
          !isOverdue &&
          statusCfg.bg,
        !isDone &&
          !isOverdue &&
          statusCfg.text
      )}
    >
      {/* Icon */}
      {isDeal ? (
        <Star className="h-3 w-3 shrink-0 fill-current" />
      ) : (
        item.platform && (
          <PlatformIcon
            platform={item.platform}
            size={12}
          />
        )
      )}

      {/* Label */}
      <span
        className={cn(
          'flex-1 truncate font-medium',
          isDone && 'line-through opacity-80'
        )}
      >
        {item.description}
      </span>

      {/* Done check */}
      {isDone && (
        <Check className="h-3 w-3 shrink-0" />
      )}
    </button>
  )
}
