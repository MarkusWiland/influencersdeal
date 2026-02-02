import prisma from '@/lib/prisma'

export async function assertCanCreateDeal(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true }
  })

  if (!user) {
    throw new Error('USER_NOT_FOUND')
  }

  if (user.subscription?.plan === 'free') {
    if (user.totalDealsCreated >= 3) {
      throw new Error('DEAL_LIMIT_REACHED')
    }
  }
}
