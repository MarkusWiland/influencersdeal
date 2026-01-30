'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useDealStore } from '@/store/use-deal-store'
import { DealEditForm } from './deal-edit-form-modal'
import { DealViewMode } from './deal-view-mode'


export function DealDetailModal() {
  const deal = useDealStore(s => s.selectedDeal)
  const closeDeal = useDealStore(s => s.closeDeal)
  const [isEditing, setIsEditing] = useState(false)

  if (!deal) return null

  return (
    <Dialog open onOpenChange={open => !open && closeDeal()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      {isEditing ? (
        <DealEditForm
          deal={deal}
          onCancel={() => setIsEditing(false)}
       
        />
      ) : (
        <DealViewMode
          deal={deal}
          onEdit={() => setIsEditing(true)}
        />
      )}
      </DialogContent>
    </Dialog>
  )
}