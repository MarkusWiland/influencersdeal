import { Button } from '@/components/ui/button'
import { FileText, Plus } from 'lucide-react'
import Link from 'next/link'

export function DealsEmptyState() {
  return (
    <div className="text-center py-12">
      <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />

      <h3 className="text-lg font-semibold mb-2">
        Inga deals ännu
      </h3>

      <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
        Lägg till din första deal för att börja spåra samarbeten,
        deadlines och intäkter.
      </p>

      <Button asChild>
        <Link href="/deals/new">
          <Plus className="h-4 w-4" />
          Skapa din första deal
        </Link>
      </Button>
    </div>
  )
}
