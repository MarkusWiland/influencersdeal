'use client'

import type { DealWithRelations } from '@/types/deal'
import { DealStatus, DeliverableStatus } from '@/generated/prisma'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Edit3, Trash2, Check, CalendarDays, ChevronRight } from 'lucide-react'

import { useDealStore } from '@/store/use-deal-store'
import { DEAL_TYPE_CONFIG, STATUS_CONFIG } from '@/lib/constants'
import { daysUntil, formatCurrency, formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'

import { DealStatusBadge } from './deal-status-badge'
import { DealTypeBadge } from './deal-type-badge'
import { toast } from 'sonner'
import { deleteDealAction } from '../actions'


interface DealViewModeProps {
  deal: DealWithRelations
  onEdit: () => void
}

export function DealViewMode({ deal, onEdit }: DealViewModeProps) {
  const { changeStatus, toggleDeliverable, closeDeal } = useDealStore()
  const isLoading = useDealStore(s => s.isLoading)


  const handleDelete = async () => {
    if (!deal) return
  
 
  
    const message = 
       'Om du tar bort denna deal kommer du inte kunna skapa en ny utan att uppgradera, då du redan skapat 3. Vill du fortsätta?'
      
  
    if (!confirm(message)) return
  
    try {
      await deleteDealAction(deal.id)
  
      toast.success('Deal borttagen')
      closeDeal()
    } catch (err: any) {
      console.error(err)
      toast.error('Kunde inte ta bort deal')
    }
  }
  


  const days = deal.deadline ? daysUntil(deal.deadline) : null

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <DialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <DialogTitle className="text-xl">{deal.brand}</DialogTitle>
            <div className="flex items-center gap-2 mt-2">
              <DealTypeBadge type={deal.type} />
              <DealStatusBadge status={deal.status} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={onEdit}>
              <Edit3 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="text-destructive hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogHeader>

      {/* AMOUNT + DEADLINE */}
      <Card>
        <CardContent className="pt-6 text-center">
          <p className="text-3xl font-bold">
            {formatCurrency(deal.amount, deal.currency)}
          </p>
          {deal.deadline && (
            <p
              className={cn(
                'mt-2 text-sm flex items-center justify-center gap-1',
                days !== null && days < 0 && 'text-destructive',
                days !== null && days <= 3 && days >= 0 && 'text-amber-500'
              )}
            >
              <CalendarDays className="h-4 w-4" />
              {formatDate(deal.deadline)}
              {days !== null && (
                <span className="text-muted-foreground ml-1">
                  ({days === 0 ? 'Idag' : days < 0 ? `${Math.abs(days)}d sen` : `${days}d kvar`})
                </span>
              )}
            </p>
          )}
        </CardContent>
      </Card>

      {/* STATUS BUTTONS */}
      <fieldset disabled={isLoading} className="space-y-2">
        <p className="text-sm font-medium">Status</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(STATUS_CONFIG).map(([key, config]) => {
            const isActive = deal.status === key
            return (
              <Button
                key={key}
                size="sm"
                variant="outline"
                className={cn(
                  isActive && config.bg,
                  isActive && config.text,
                  isActive && config.border
                )}
                onClick={() => changeStatus(key as DealStatus)}
              >
                <config.icon className="h-3 w-3 mr-1" />
                {config.label}
              </Button>
            )
          })}
        </div>
      </fieldset>

      <Separator />

      {/* DELIVERABLES */}
      <div className="space-y-2">
        <p className="text-sm font-medium">
          Deliverables ({deal.deliverables.filter(d => d.status === DeliverableStatus.done).length}/
          {deal.deliverables.length})
        </p>

        {deal.deliverables.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">Inga deliverables</p>
        ) : (
          <ul className="space-y-2">
            {deal.deliverables.map(d => {
              const done = d.status === DeliverableStatus.done
              return (
                <li
                  key={d.id}
                  onClick={() => toggleDeliverable(d.id)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors hover:bg-muted/50',
                    done && 'bg-muted/50 opacity-60'
                  )}
                >
                  <div
                    className={cn(
                      'h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
                      done ? 'bg-emerald-500 border-emerald-500' : 'border-muted-foreground/30'
                    )}
                  >
                    {done && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <span className={cn('flex-1 text-sm', done && 'line-through')}>
                    {d.description}
                  </span>
                  {d.deadline && (
                    <Badge variant="outline">{formatDate(d.deadline)}</Badge>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* NOTES */}
      {deal.notes && (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-sm font-medium">Anteckningar</p>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {deal.notes}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
interface Props {
  deal: DealWithRelations
  onClick?: () => void
}

export function DealCard({ deal, onClick }: Props) {
  const typeConfig = DEAL_TYPE_CONFIG[deal.type]
  const days = deal.deadline ? daysUntil(deal.deadline) : null
  const isOverdue = days !== null && days < 0
  const isUrgent = days !== null && days >= 0 && days <= 3

  const completedCount = deal.deliverables.filter(d => d.status === 'done').length
  const totalCount = deal.deliverables.length
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <Card
      onClick={onClick}
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        'border-l-4',
        typeConfig.border.replace('border-', 'border-l-'),
        isOverdue && 'ring-1 ring-destructive/50',
        isUrgent && 'ring-1 ring-amber-500/50'
      )}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold truncate">{deal.brand}</h3>
            <div className="flex items-center gap-2 mt-1">
              <DealTypeBadge type={deal.type} />
              <DealStatusBadge status={deal.status} />
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
        </div>

        {/* Amount */}
        <p className="text-2xl font-bold mb-2">
          {formatCurrency(deal.amount, deal.currency)}
        </p>

        {/* Deadline */}
        {deal.deadline && (
          <p
            className={cn(
              'text-sm flex items-center gap-1 mb-3',
              isOverdue && 'text-destructive',
              isUrgent && !isOverdue && 'text-amber-500',
              !isOverdue && !isUrgent && 'text-muted-foreground'
            )}
          >
            <CalendarDays className="h-4 w-4" />
            {formatDate(deal.deadline)}
            {days !== null && (
              <span>
                ({days === 0 ? 'Idag' : days < 0 ? `${Math.abs(days)}d sen` : `${days}d kvar`})
              </span>
            )}
          </p>
        )}

        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Deliverables</span>
              <span>{completedCount}/{totalCount}</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={cn('h-full transition-all', typeConfig.bg.replace('/15', ''))}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
