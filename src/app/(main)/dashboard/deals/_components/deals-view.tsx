'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { DealWithRelations } from '@/types/deal'
import type { SubscriptionWithLimits } from '../_data/get-subscription'
import { DealStatus } from '@/generated/prisma'

import {
  Inbox,
  Zap,
  CheckCircle2,
  Plus,
  Sparkles,
  Lock,
  Search,
  SlidersHorizontal
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip'



import { useDealStore } from '@/store/use-deal-store'

import { STATUS_CONFIG } from '@/lib/constants'
import { groupDealsByStatus, type GroupedDeals } from '@/lib/helpers/group-deals'
import { useDebounce } from '@/hooks/use-debounce'
import { CreateDealSheet } from './create-deal-sheet'
import { LimitAlert } from './limit-alert'
import { EmptyState } from './empty-state'
import { DealDetailModal } from './deal-detail-modal'
import { SectionHeader } from './section-header'
import { DealCard } from './deal-card'

/* ------------------------------------------------------------------ */
/* TYPES                                                               */
/* ------------------------------------------------------------------ */

interface Props {
  initialDeals: DealWithRelations[]
  subscription: SubscriptionWithLimits | null
  searchParams: {
    q?: string
    status?: string
  }
}

/* ------------------------------------------------------------------ */
/* COMPONENT                                                           */
/* ------------------------------------------------------------------ */

export function DealsView({ initialDeals, subscription, searchParams }: Props) {
  const router = useRouter()
  const openDeal = useDealStore(s => s.openDeal)

  /* Local state for search input */
  const [searchInput, setSearchInput] = useState(searchParams.q ?? '')
  const debouncedSearch = useDebounce(searchInput, 300)

  /* Update URL on search/filter change */
  const updateFilters = (updates: { q?: string; status?: string }) => {
    const params = new URLSearchParams()
    
    const newQuery = updates.q ?? debouncedSearch
    const newStatus = updates.status ?? searchParams.status
    
    if (newQuery) params.set('q', newQuery)
    if (newStatus && newStatus !== 'all') params.set('status', newStatus)
    
    router.push(`/dashboard/deals?${params.toString()}`)
  }

  /* Computed values */
  const limits = subscription?.limits ?? { maxDeals: 3, maxAiUploads: 0 }
  const isDealLimitReached = initialDeals.length >= limits.maxDeals
  const isAiLimitReached = (subscription?.aiUploadsUsed ?? 0) >= limits.maxAiUploads

  const grouped = useMemo<GroupedDeals>(
    () => groupDealsByStatus(initialDeals),
    [initialDeals]
  )

  const totalDeals = initialDeals.length
  const hasDeals = totalDeals > 0

  /* Render */
  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* HEADER */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Deals</h1>
            <p className="text-sm text-muted-foreground">
              {totalDeals} {totalDeals === 1 ? 'deal' : 'deals'}
              {limits.maxDeals !== Infinity && (
                <span className="ml-1">
                  ({limits.maxDeals - totalDeals} kvar)
                </span>
              )}
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2">
            {/* AI Upload */}
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="outline"
                    disabled={isDealLimitReached || isAiLimitReached}
                    asChild={!isDealLimitReached && !isAiLimitReached}
                  >
                    {!isDealLimitReached && !isAiLimitReached ? (
                      <Link href="/dashboard/deals/upload">
                        <Sparkles className="h-4 w-4" />
                        AI-uppladdning
                      </Link>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        AI-uppladdning
                      </>
                    )}
                  </Button>
                </span>
              </TooltipTrigger>
              {(isDealLimitReached || isAiLimitReached) && (
                <TooltipContent>
                  {isDealLimitReached
                    ? 'Deal-gräns nådd'
                    : 'AI-uppladdningar slut'}
                </TooltipContent>
              )}
            </Tooltip>

            {/* Manual Create */}
            <CreateDealSheet disabled={isDealLimitReached}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button disabled={isDealLimitReached}>
                      <Plus className="h-4 w-4" />
                      Ny deal
                    </Button>
                  </span>
                </TooltipTrigger>
                {isDealLimitReached && (
                  <TooltipContent>Deal-gräns nådd</TooltipContent>
                )}
              </Tooltip>
            </CreateDealSheet>
          </div>
        </header>

        {/* LIMIT ALERT */}
        {isDealLimitReached && (
          <LimitAlert
            type="deals"
            current={totalDeals}
            max={limits.maxDeals}
          />
        )}

        {/* FILTERS */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Sök brand..."
              value={searchInput}
              onChange={e => {
                setSearchInput(e.target.value)
                // Debounced update happens via useEffect
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  updateFilters({ q: searchInput })
                }
              }}
              className="pl-10"
            />
          </div>

          <Select
            value={searchParams.status ?? 'all'}
            onValueChange={status => updateFilters({ status })}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Alla statusar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alla statusar</SelectItem>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  <span className="flex items-center gap-2">
                    <config.icon className="h-3 w-3" />
                    {config.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* CONTENT */}
        {!hasDeals ? (
          <EmptyState
            title="Inga deals ännu"
            description="Kom igång genom att skapa din första deal"
            action={
              <CreateDealSheet>
                <Button>
                  <Plus className="h-4 w-4" />
                  Skapa din första deal
                </Button>
              </CreateDealSheet>
            }
          />
        ) : (
          <div className="space-y-8">
            {/* INBOX */}
            {grouped.inbox.length > 0 && (
              <DealSection
                icon={<Inbox className="h-4 w-4 text-orange-500" />}
                title="Inkorg"
                deals={grouped.inbox}
                onDealClick={openDeal}
              />
            )}

            {/* ACTIVE */}
            {grouped.active.length > 0 && (
              <DealSection
                icon={<Zap className="h-4 w-4 text-blue-500" />}
                title="Aktiva"
                deals={grouped.active}
                onDealClick={openDeal}
              />
            )}

            {/* COMPLETED */}
            {grouped.completed.length > 0 && (
              <DealSection
                icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                title="Avslutade"
                deals={grouped.completed}
                onDealClick={openDeal}
                collapsed
              />
            )}
          </div>
        )}

        {/* GLOBAL MODAL */}
        <DealDetailModal />
      </div>
    </TooltipProvider>
  )
}

/* ------------------------------------------------------------------ */
/* DEAL SECTION                                                        */
/* ------------------------------------------------------------------ */

function DealSection({
  icon,
  title,
  deals,
  onDealClick,
  collapsed = false
}: {
  icon: React.ReactNode
  title: string
  deals: DealWithRelations[]
  onDealClick: (deal: DealWithRelations) => void
  collapsed?: boolean
}) {
  const [isExpanded, setIsExpanded] = useState(!collapsed)

  return (
    <section className="space-y-3">
      <SectionHeader
        icon={icon}
        title={title}
        count={deals.length}
        expanded={isExpanded}
        onToggle={() => setIsExpanded(e => !e)}
      />

      {isExpanded && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map(deal => (
            <DealCard
              key={deal.id}
              deal={deal}
              onClick={() => onDealClick(deal)}
            />
          ))}
        </div>
      )}
    </section>
  )
}