import { cache } from 'react'
import prisma from '@/lib/prisma'
import type { Subscription } from '@/generated/prisma'

export type SubscriptionWithLimits = Subscription & {
  limits: {
    maxDeals: number
    maxAiUploads: number
    hasEmail: boolean
  }
}

const PLAN_LIMITS = {
  free: { maxDeals: 3, maxAiUploads: 0, hasEmail: false },
  basic: { maxDeals: Infinity, maxAiUploads: 15, hasEmail: false },
  pro: { maxDeals: Infinity, maxAiUploads: Infinity, hasEmail: true }
} as const

/**
 * Hämtar subscription med limits - cachad per request
 */
export const getSubscription = cache(
  async (userId: string): Promise<SubscriptionWithLimits | null> => {
    try {
      const subscription = await prisma.subscription.findUnique({
        where: { userId }
      })

      if (!subscription) {
        // Return default free plan
        return {
          id: '',
          userId,
          plan: 'free',
          status: 'active',
          aiUploadsUsed: 0,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          createdAt: new Date(),
          updatedAt: new Date(),
          limits: PLAN_LIMITS.free
        }
      }

      const plan = subscription.plan as keyof typeof PLAN_LIMITS
      const limits = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free

      return {
        ...subscription,
        limits
      }
    } catch (error) {
      console.error('[getSubscription] Error:', error)
      return null
    }
  }
)