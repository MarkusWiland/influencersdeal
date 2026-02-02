// app/(main)/dashboard/history/page.tsx
import prisma from '@/lib/prisma'
import { getServerSession } from '@/lib/get-session'
import { redirect } from 'next/navigation'

import { DealStatus } from '@/generated/prisma'
import { HistoryTable } from './_components/history-table'

export default async function HistoryPage() {
  const session = await getServerSession()
  if (!session?.user?.id) redirect('/sign-in')

    const deals = await prisma.deal.findMany({
      where: {
        userId: session.user.id,
        status: DealStatus.archived
      },
      orderBy: { archivedAt: 'desc' },
      include: {
        deliverables: true,
        timeline: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })
    

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Arkiverade deals</h1>
        <p className="text-sm text-muted-foreground">
          Alla avslutade samarbeten och historik
        </p>
      </div>

      <HistoryTable deals={deals} />
    </div>
  )
}
