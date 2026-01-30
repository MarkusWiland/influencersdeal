import { cache } from 'react'
import prisma from '@/lib/prisma'
import { DealStatus } from '@/generated/prisma'
import type { DealWithRelations } from '@/types/deal'

interface GetDealsParams {
  q?: string
  status?: string
}

/**
 * Hämtar deals med relationer - cachad per request
 */
export const getDealsWithRelations = cache(
  async (
    userId: string,
    params: GetDealsParams = {}
  ): Promise<DealWithRelations[]> => {
    // Validera status
    const status = isValidStatus(params.status) ? params.status : undefined

    // Sanera sökfråga
    const query = sanitizeQuery(params.q)

    try {
      const deals = await prisma.deal.findMany({
        where: {
          userId,
          // Exkludera arkiverade som standard
          status: status ?? { not: DealStatus.archived },
          // Sökfilter
          ...(query && {
            brand: {
              contains: query,
              mode: 'insensitive'
            }
          })
        },
        include: {
          deliverables: {
            orderBy: { deadline: 'asc' }
          },
          timeline: {
            orderBy: { createdAt: 'desc' }
          }
        },
        orderBy: [
          { status: 'asc' },
          { deadline: 'asc' },
          { createdAt: 'desc' }
        ]
      })

      return deals
    } catch (error) {
      console.error('[getDealsWithRelations] Error:', error)
      throw new Error('Kunde inte hämta deals')
    }
  }
)

/* Helpers */

function isValidStatus(status: string | undefined): status is DealStatus {
  if (!status || status === 'all') return false
  return Object.values(DealStatus).includes(status as DealStatus)
}

function sanitizeQuery(query: string | undefined): string | undefined {
  if (!query) return undefined
  // Ta bort farliga tecken, max 100 tecken
  return query.trim().slice(0, 100).replace(/[<>]/g, '')
}