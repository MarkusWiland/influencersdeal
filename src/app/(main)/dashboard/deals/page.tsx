import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'
import { getServerSession } from '@/lib/get-session'
import { DealsViewSkeleton } from './_components/deals-view-skeleton'
import { getDealsWithRelations } from './_data/get-deals'
import { getSubscription } from './_data/get-subscription'
import { DealsView } from './_components/deals-view'



/* ------------------------------------------------------------------ */
/* METADATA                                                            */
/* ------------------------------------------------------------------ */

export const metadata: Metadata = {
  title: 'Deals | DealFlow',
  description: 'Hantera dina deals och samarbeten'
}

/* ------------------------------------------------------------------ */
/* TYPES                                                               */
/* ------------------------------------------------------------------ */

interface SearchParams {
  q?: string
  status?: string
}

interface PageProps {
  searchParams: Promise<SearchParams>
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default async function DealsPage({ searchParams }: PageProps) {
  // Auth guard
  const session = await getServerSession()

  if (!session?.user?.id) {
    redirect('/login')
  }

  // Await searchParams (Next.js 15)
  const params = await searchParams

  return (
    <div className="container py-6">
      <Suspense fallback={<DealsViewSkeleton />}>
        <DealsContent userId={session.user.id} searchParams={params} />
      </Suspense>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* ASYNC CONTENT (separerad för Suspense)                              */
/* ------------------------------------------------------------------ */

async function DealsContent({
  userId,
  searchParams
}: {
  userId: string
  searchParams: SearchParams
}) {
  // Parallel data fetching
  const [deals, subscription] = await Promise.all([
    getDealsWithRelations(userId, searchParams),
    getSubscription(userId)
  ])

  return (
    <DealsView
      initialDeals={deals}
      subscription={subscription}
      searchParams={searchParams}
    />
  )
}