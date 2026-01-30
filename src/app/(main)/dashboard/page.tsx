// app/(app)/page.tsx
import prisma from '@/lib/prisma'
import DashboardClient from './_components/dashboard-client'


export default async function DashboardPage() {
  const deals = await prisma.deal.findMany({
    orderBy: { createdAt: 'desc' },
    include: { deliverables: true, timeline: true }
  })

  return <DashboardClient deals={deals} />
}
