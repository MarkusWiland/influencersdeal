import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface Props {
  type: 'deals' | 'ai'
  current: number
  max: number
}

export function LimitAlert({ type, current, max }: Props) {
  const messages = {
    deals: {
      title: 'Deal-gräns nådd',
      description: `Du har nått gränsen på ${max} deals. Uppgradera för obegränsade deals.`
    },
    ai: {
      title: 'AI-uppladdningar slut',
      description: `Du har använt alla ${max} AI-uppladdningar denna månad.`
    }
  }

  const { title, description } = messages[type]

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4">
      <div className="flex items-center gap-3">
        <Lock className="h-5 w-5 shrink-0 text-amber-500" />
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Button size="sm" variant="secondary" asChild>
        <Link href="/dashboard/settings/billing">Uppgradera</Link>
      </Button>
    </div>
  )
}