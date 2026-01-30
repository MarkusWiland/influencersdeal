import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Lock } from 'lucide-react'
import Link from 'next/link'

interface DealsLimitAlertProps {
  limit: number
}

export function DealsLimitAlert({ limit }: DealsLimitAlertProps) {
  return (
    <Alert className="border-amber-500/50 bg-amber-500/10">
      <div className="flex items-start gap-3">
        <Lock className="h-4 w-4 text-amber-500 mt-1" />
        <div className="flex-1">
          <AlertTitle>Deal-gräns nådd</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>
              Du har nått gränsen på {limit} deals. Uppgradera för obegränsade
              deals.
            </span>

            <Button asChild size="sm" variant="secondary">
              <Link href="/settings/billing">Uppgradera</Link>
            </Button>
          </AlertDescription>
        </div>
      </div>
    </Alert>
  )
}
