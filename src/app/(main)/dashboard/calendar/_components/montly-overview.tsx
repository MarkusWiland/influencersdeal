import { Progress } from '@/components/ui/progress'
import { CalendarItem } from './calendar-types'

export function MonthlyOverview({ items, onSelectDeal }: { items: CalendarItem[], onSelectDeal: (dealId: string) => void }) {
  const total = items.length
  const done = items.filter(i => i.status === 'done').length
  const pending = total - done
  const progress = total === 0 ? 0 : (done / total) * 100

  return (
    <div className="rounded-xl border p-4">
      <div className="mb-2 flex justify-between">
        <div>
          <div className="font-semibold">Månadsöversikt</div>
          <div className="text-xs text-muted-foreground">Framsteg</div>
        </div>
        <div className="text-sm font-medium">
          {done} / {total} klara
        </div>
      </div>

      <Progress value={progress} className="mb-4" />

      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-muted p-3">
          <div className="text-lg font-bold">{pending}</div>
          <div className="text-xs text-muted-foreground">Återstår</div>
        </div>

        <div className="rounded-lg bg-emerald-500/10 p-3">
          <div className="text-lg font-bold text-emerald-500">{done}</div>
          <div className="text-xs text-muted-foreground">Klara</div>
        </div>
      </div>
    </div>
  )
}
