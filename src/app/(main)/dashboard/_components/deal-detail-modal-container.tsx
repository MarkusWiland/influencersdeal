import { DealDetailModal } from "@/app/(main)/dashboard/deals/_components/deal-detail-modal"
import { useDealStore } from "@/store/use-deal-store"


export function DealDetailModalContainer() {
  const {
    selectedDeal,
    closeDeal,
    changeStatus,
    toggleDeliverable
  } = useDealStore()

  return (
    <DealDetailModal
      deal={selectedDeal}
      open={!!selectedDeal}
      onOpenChange={(open) => !open && closeDeal()}
      onEdit={() => {/* route to edit */}}
      onDelete={() => closeDeal()}
      onChangeStatus={changeStatus}
      onToggleDeliverable={toggleDeliverable}
    />
  )
}
