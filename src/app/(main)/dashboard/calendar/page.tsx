
import prisma from '@/lib/prisma'
import { CalendarView } from './_components/calendar-view'
import { getServerSession } from '@/lib/get-session'
import { redirect } from 'next/navigation'
  import type { DealWithRelations } from '@/types/deal'
import { DealDetailModal } from '../deals/_components/deal-detail-modal'

export default async function CalendarPage() {
  const session = await getServerSession()
  if (!session?.user?.id) redirect('/sign-in')

  const deals: DealWithRelations[] = await prisma.deal.findMany({
    where: {
      userId: session.user.id,
      status: { not: 'archived' }
    },
    include: {
      deliverables: {
        orderBy: { deadline: 'asc' }
      },
      timeline: {
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: {
      deadline: 'asc'
    }
  })

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-6">
      <CalendarView deals={deals} />
      <DealDetailModal />
    </div>
  )
}
