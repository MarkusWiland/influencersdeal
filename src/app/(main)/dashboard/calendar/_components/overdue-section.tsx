import { AlertTriangle, CalendarDays } from 'lucide-react'
import { differenceInDays, startOfDay } from 'date-fns'
import { CalendarItem } from './calendar-types'

export function OverdueSection({
  items,
  onSelectDeal
}: {
  items: CalendarItem[]
  onSelectDeal: (dealId: string) => void
}) {
  if (items.length === 0) return null

  const today = startOfDay(new Date())

  return (
    <div className="rounded-xl border p-4">
      <div className="mb-3 flex items-center gap-2 font-semibold">
        <CalendarDays className="h-4 w-4" />
        Försenade ({items.length})
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Inga deadlines försenade
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => {
            const daysLate = differenceInDays(today, item.deadline)

            return (
              <div
                key={item.id}
                onClick={() => onSelectDeal(item.dealId)}
                className="flex items-center justify-between rounded-lg bg-destructive/10 px-3 py-2 cursor-pointer hover:bg-destructive/20 transition"
              >
                <div>
                  <div className="font-medium">{item.brand}</div>
                  <div className="text-xs text-muted-foreground">
                    {item.description}
                </div>
              </div>
                  <span className="rounded-full bg-destructive/20 px-2 py-0.5 text-xs text-destructive">
                      {daysLate}d sen
                  </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}