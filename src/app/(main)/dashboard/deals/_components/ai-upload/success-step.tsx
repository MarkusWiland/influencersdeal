'use client'

import type { DealWithRelations } from '@/types/deal'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Plus, ArrowRight } from 'lucide-react'
import { formatCurrency } from '@/lib/formatters'
import { DealTypeBadge } from '../deal-type-badge'
import { DealStatusBadge } from '../deal-status-badge'

interface Props {
  deal: DealWithRelations
  onCreateAnother: () => void
  onGoToDeals: () => void
}

export function SuccessStep({ deal, onCreateAnother, onGoToDeals }: Props) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-emerald-500/10 mb-4">
          <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold">Deal skapad!</h1>
        <p className="text-muted-foreground">
          Din deal har sparats och finns nu i din deals-lista
        </p>
      </div>

      {/* Deal preview */}
      <Card className="max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{deal.brand}</h3>
                <div className="flex gap-2 mt-1">
                  <DealTypeBadge type={deal.type} />
                  <DealStatusBadge status={deal.status} />
                </div>
              </div>
            </div>

            <div className="text-3xl font-bold">
              {formatCurrency(deal.amount, deal.currency)}
            </div>

            {deal.deliverables.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {deal.deliverables.length} deliverable(s)
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <Button variant="outline" onClick={onCreateAnother}>
          <Plus className="h-4 w-4" />
          Ladda upp en till
        </Button>
        <Button onClick={onGoToDeals}>
          Gå till deals
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
