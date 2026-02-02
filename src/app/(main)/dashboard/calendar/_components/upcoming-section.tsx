import { CalendarDays } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { CalendarItem } from './calendar-types'

export function UpcomingSection({
  items,
  onSelectDeal
}: {
  items: CalendarItem[]
  onSelectDeal: (dealId: string) => void
}) {
  return (
    <div className="rounded-xl border p-4">
      <div className="mb-3 flex items-center gap-2 font-semibold">
        <CalendarDays className="h-4 w-4" />
        Kommande 7 dagar
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Inga deadlines kommande veckan
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => {
            const daysLeft = differenceInDays(item.deadline, new Date())

            return (
              <div
                key={item.id}
                onClick={() => onSelectDeal(item.dealId)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer hover:bg-muted transition"
              >
                <div className="w-12 text-center">
                  <div className="text-lg font-bold">
                    {format(item.deadline, 'd')}
                  </div>
                  <div className="text-xs uppercase text-muted-foreground">
                    {format(item.deadline, 'EEE')}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="font-medium">{item.description}</div>
                  <div className="text-xs text-muted-foreground">
                    {item.brand}
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  {daysLeft === 0 ? 'Idag' : `${daysLeft}d`}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
