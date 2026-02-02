import { Deal, Deliverable } from '@/generated/prisma'
import { STATUS_CONFIG } from '@/lib/constants'
import { formatCurrency } from '@/lib/formatters'

import { Badge } from '@/components/ui/badge'
import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PlatformIcon } from './plats-form-icon'

interface DealCardProps {
  deal: Deal & {
    deliverables: Deliverable[]
  }
  onClick: () => void
}

export function DealCard({ deal, onClick }: DealCardProps) {
  const status = STATUS_CONFIG[deal.status]

  const completed = deal.deliverables.filter(
    d => d.status === 'done'
  ).length

  const total = deal.deliverables.length

  return (
    <div
      onClick={onClick}
      className={cn(
        'group cursor-pointer rounded-xl border bg-card p-4',
        'transition-all hover:bg-muted/40'
      )}
    >
      {/* TOP */}
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          {/* Brand icon */}
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-bold text-primary">
              {deal.brand.charAt(0)}
            </span>
          </div>

          {/* Brand + platforms */}
          <div>
            <div className="font-semibold leading-tight">
              {deal.brand}
            </div>

            <div className="mt-1 flex gap-1 text-muted-foreground">
              {deal.platforms.map(p => (
                <PlatformIcon key={p} platform={p} size={14} />
              ))}
            </div>
          </div>
        </div>

        {/* Status */}
        <Badge
          variant="outline"
          className="flex items-center gap-1"
          style={{
            borderColor: status.bg,
            color: status.bg
          }}
        >
          <status.icon className="h-3 w-3" />
          {status.label}
        </Badge>
      </div>

      {/* AMOUNT */}
      <div className="mt-4 text-lg font-semibold">
        {formatCurrency(deal.amount, deal.currency)}
      </div>

      {/* FOOTER */}
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        {/* Deadline */}
        {deal.deadline ? (
          <div className="flex items-center gap-1">
            <CalendarDays className="h-3 w-3" />
            <span>
              {new Date(deal.deadline).toLocaleDateString('sv-SE', {
                day: 'numeric',
                month: 'short'
              })}
            </span>
          </div>
        ) : (
          <span />
        )}

        {/* Deliverables progress */}
        {total > 0 && (
          <div className="rounded-full bg-muted px-2 py-0.5 text-xs">
          <span className="text-muted-foreground">Deliverables</span> {completed}/{total}
          </div>
      )}
    </div>
  </div>
)
}
