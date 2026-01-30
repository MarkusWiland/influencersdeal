'use client'

import {
  Plus,
  CheckCircle2,
  TrendingUp,
  Clock,
  Zap,
  ChevronRight
} from 'lucide-react'

import type { DealWithRelations } from '@/types/deal'


import { RecentDeal, StatCard } from '../stat-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DealDetailModalContainer } from '@/components/DealDetailModalContainer'
import { useDealStore } from '@/store/use-deal-store'

export default function DashboardClient({
  deals
}: {
  deals: DealWithRelations[]
}) {
  const openDeal = useDealStore(s => s.openDeal)

  return (
    <>
      <main className="space-y-8">
        {/* HEADER */}
        <section className="flex justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Välkommen tillbaka!
            </p>
          </div>

          <Button>
            <Plus className="h-4 w-4" /> Ny deal
          </Button>
        </section>

        {/* STATS */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Totalt intjänat" value="0 kr" icon={<CheckCircle2 />} />
          <StatCard title="Förväntad intäkt" value="98 000 kr" icon={<TrendingUp />} />
          <StatCard title="Väntar betalning" value="25 000 kr" icon={<Clock />} />
          <StatCard title="Aktiva deals" value="3" icon={<Zap />} />
        </section>

        {/* RECENT DEALS */}
        <Card>
          <CardHeader className="flex justify-between">
            <CardTitle>Senaste deals</CardTitle>
            <Button variant="ghost" size="sm">
              Visa alla <ChevronRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {deals.slice(0, 4).map(deal => (
              <RecentDeal
                key={deal.id}
                brand={deal.brand}
                amount={`${deal.amount} kr`}
                status={deal.status}
                icon={<Zap />}
                onClick={() => openDeal(deal)}
              />
            ))}
          </CardContent>
        </Card>
      </main>

      {/* GLOBAL MODAL */}
      <DealDetailModalContainer />
    </>
  )
}
