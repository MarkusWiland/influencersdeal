'use client'

import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/formatters'
import { DealStatus } from '@/generated/prisma'
import { FinanceChart } from './finance-chart'


interface Deal {
  amount: number
  paidAmount: number | null
  status: DealStatus
  createdAt: Date
  paidAt: Date | null
}

export function FinanceDashboard({ deals }: { deals: Deal[] }) {
  const [range, setRange] = useState<'day' | 'week' | 'month'>('month')

  const stats = useMemo(() => {
    let total = 0
    let paid = 0
    let pending = 0
    let awaiting = 0

    for (const d of deals) {
      total += d.amount

      if (d.status === DealStatus.paid) {
        paid += d.paidAmount ?? d.amount
      }

      if (
        d.status === DealStatus.accepted ||
        d.status === DealStatus.in_production ||
        d.status === DealStatus.delivered
      ) {
        pending += d.amount
      }

      if (d.status === DealStatus.awaiting_payment) {
        awaiting += d.amount
      }
    }

    return { total, paid, pending, awaiting }
  }, [deals])

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold">Ekonomi</h1>
        <p className="text-muted-foreground">
          Översikt av dina intäkter och pågående affärer
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat title="Totalt värde" value={stats.total} />
        <Stat title="Intjänat" value={stats.paid} />
        <Stat title="Pågående" value={stats.pending} />
        <Stat title="Väntar betalning" value={stats.awaiting} />
      </div>

      {/* CHART */}
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Intäkter över tid</CardTitle>

          <Tabs value={range} onValueChange={v => setRange(v as any)}>
            <TabsList>
              <TabsTrigger value="day">Dag</TabsTrigger>
              <TabsTrigger value="week">Vecka</TabsTrigger>
              <TabsTrigger value="month">Månad</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent>
          <FinanceChart deals={deals} range={range} />
        </CardContent>
      </Card>
    </div>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-2xl font-bold">
        {formatCurrency(value, 'SEK')}
      </CardContent>
    </Card>
  )
}
