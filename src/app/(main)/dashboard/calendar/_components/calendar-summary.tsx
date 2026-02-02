import { CalendarItem } from "./calendar-types"
import { MonthlyOverview } from "./montly-overview"

import { OverdueSection } from "./overdue-section"
import { UpcomingSection } from "./upcoming-section"

interface CalendarSummaryProps {
  overdue: CalendarItem[]
  upcoming: CalendarItem[]
  monthItems: CalendarItem[]
  onSelectDeal: (dealId: string) => void
}

export function CalendarSummary({
  overdue,
  upcoming,
  monthItems,
  onSelectDeal
}: CalendarSummaryProps) {
  return (
    <div className="space-y-6">
      <OverdueSection
        items={overdue}
        onSelectDeal={onSelectDeal}
      />

      <UpcomingSection
        items={upcoming}
        onSelectDeal={onSelectDeal}
      />

      <MonthlyOverview items={monthItems} onSelectDeal={onSelectDeal} />
    </div>
  )
}
