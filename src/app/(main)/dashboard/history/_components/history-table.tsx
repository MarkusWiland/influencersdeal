'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Eye } from 'lucide-react'

import { formatCurrency, formatDate, formatDateLong } from '@/lib/formatters'
import { Currency, DEAL_TYPE_CONFIG } from '@/lib/constants'
import { PlatformIcon } from '../../deals/_components/plats-form-icon'
import type { DealWithRelations } from '@/types/deal'
import { useDealStore } from '@/store/use-deal-store'
import { DealDetailModal } from '../../deals/_components/deal-detail-modal'

interface HistoryTableProps {
  deals: DealWithRelations[]
}

export function HistoryTable({ deals }: HistoryTableProps) {
  const openDeal = useDealStore(s => s.openDeal)

  if (deals.length === 0) {
    return (
      <div className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
        Inga arkiverade deals ännu
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Brand</TableHead>
              <TableHead>Plattformar</TableHead>
              <TableHead>Typ</TableHead>
              <TableHead className="text-right">Belopp</TableHead>
              <TableHead>Arkiverad</TableHead>
              <TableHead className="w-[60px]" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {deals.map(deal => {
              const typeCfg = DEAL_TYPE_CONFIG[deal.type]

              return (
                <TableRow key={deal.id}>
                  <TableCell className="font-medium">
                    {deal.brand}
                  </TableCell>

                  <TableCell>
                    <div className="flex gap-1">
                      {deal.platforms.map(p => (
                        <PlatformIcon key={p} platform={p} size={16} />
                      ))}
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="flex items-center gap-1 text-sm">
                      <typeCfg.icon className="h-3 w-3" />
                      {typeCfg.label}
                    </span>
                  </TableCell>

                  <TableCell className="text-right">
                    {formatCurrency(
                      deal.paidAmount ?? deal.amount,
                      (deal.currency as Currency) ?? 'SEK'
                    ) as Currency}
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {deal.archivedAt
                      ? formatDateLong(deal.archivedAt)
                      : '—'}
                  </TableCell>

                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openDeal(deal)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* ✅ EN global modal */}
      <DealDetailModal />
    </>
  )
}
