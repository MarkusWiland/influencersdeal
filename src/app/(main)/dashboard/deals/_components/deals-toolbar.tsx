'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Sparkles, Search } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

interface DealsToolbarProps {
  canCreateDeal: boolean
}

export function DealsToolbar({ canCreateDeal }: DealsToolbarProps) {
  const router = useRouter()
  const params = useSearchParams()

  function updateQuery(q: string) {
    const sp = new URLSearchParams(params)
    q ? sp.set('q', q) : sp.delete('q')
    router.push(`/deals?${sp.toString()}`)
  }

  return (
    <div className="flex gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Sök brand…"
          defaultValue={params.get('q') ?? ''}
          onChange={e => updateQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Button disabled={!canCreateDeal}>
        <Plus className="h-4 w-4" />
        Manuell deal
      </Button>

      <Button variant="outline" disabled={!canCreateDeal}>
        <Sparkles className="h-4 w-4" />
        AI-uppladdning
      </Button>
    </div>
  )
}
