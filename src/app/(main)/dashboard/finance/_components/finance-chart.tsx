'use client'
import { format } from 'date-fns'
import { sv } from 'date-fns/locale'
import { DealStatus } from '@/generated/prisma'
interface ChartPoint {
  label: string
  paid: number
  pipeline: number
}


import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/formatters'


interface Props {
  deals: {
    amount: number
    paidAmount: number | null
    status: DealStatus
    createdAt: Date
  }[]
  range: 'day' | 'week' | 'month'
}

export function FinanceChart({ deals, range }: Props) {
  const data = aggregateDeals(deals, range)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">
          Intäktsutveckling
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Betalt vs pågående
        </p>
      </CardHeader>

      <CardContent>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={v => formatCurrency(v)}
              />

              <Tooltip
                formatter={(value: number) =>
                  formatCurrency(value)
                }
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid hsl(var(--border))',
                  background: 'hsl(var(--background))'
                }}
              />

              {/* PAID */}
              <Line
                type="monotone"
                dataKey="paid"
                name="Betalt"
                stroke="hsl(var(--primary))"
                strokeWidth={2.5}
                dot={false}
              />

              {/* PIPELINE */}
              <Line
                type="monotone"
                dataKey="pipeline"
                name="Pågående"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="mt-4 flex gap-6 text-sm">
          <LegendDot color="bg-primary" label="Betalt" />
          <LegendDot
            color="bg-muted-foreground"
            label="Pågående"
          />
        </div>
      </CardContent>
    </Card>
  )
}

function LegendDot({
  color,
  label
}: {
  color: string
  label: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-muted-foreground">{label}</span>
    </div>
  )
}

export function aggregateDeals(
  deals: {
    amount: number
    paidAmount: number | null
    status: DealStatus
    createdAt: Date
  }[],
  range: 'day' | 'week' | 'month'
): ChartPoint[] {
  const map = new Map<string, ChartPoint>()

  for (const deal of deals) {
    const date = deal.createdAt

    let key = ''
    let label = ''

    if (range === 'day') {
      key = format(date, 'yyyy-MM-dd')
      label = format(date, 'd MMM', { locale: sv })
    }

    if (range === 'week') {
      key = format(date, 'yyyy-ww')
      label = `v.${format(date, 'w')}`
    }

    if (range === 'month') {
      key = format(date, 'yyyy-MM')
      label = format(date, 'MMM yyyy', { locale: sv })
    }

    if (!map.has(key)) {
      map.set(key, { label, paid: 0, pipeline: 0 })
    }

    const point = map.get(key)!
    const value = deal.paidAmount ?? deal.amount

    if (deal.status === DealStatus.paid) {
      point.paid += value
    } else if (
      deal.status === DealStatus.accepted ||
      deal.status === DealStatus.in_production ||
      deal.status === DealStatus.awaiting_payment
    ) {
      point.pipeline += value
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v)
}
