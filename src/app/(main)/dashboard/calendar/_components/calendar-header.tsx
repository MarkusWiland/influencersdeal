import { Button } from '@/components/ui/button'

export function CalendarHeader({
  month,
  onPrev,
  onNext
}: {
  month: Date
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <header>
      <h1 className="text-3xl font-bold">Kalender</h1>
      <p className="text-muted-foreground mb-4">
        Dina deadlines och leveranser
      </p>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onPrev}>← Föregående</Button>
        <h2 className="text-xl font-semibold capitalize">
          {month.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })}
        </h2>
        <Button variant="outline" onClick={onNext}>Nästa →</Button>
      </div>
    </header>
  )
}
