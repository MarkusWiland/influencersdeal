import prisma from '@/lib/prisma'
import { getServerSession } from '@/lib/get-session'
import { FinanceDashboard } from './_components/finance-dashboard'

export default async function FinancePage() {
  const session = await getServerSession()
  if (!session?.user?.id) return null

  const deals = await prisma.deal.findMany({
    where: {
      userId: session.user.id
    },
    select: {
      id: true,
      amount: true,
      paidAmount: true,
      currency: true,
      status: true,
      createdAt: true,
      paidAt: true
    }
  })

  return <FinanceDashboard deals={deals} />
}
