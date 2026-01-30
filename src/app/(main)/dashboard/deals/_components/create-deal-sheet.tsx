// components/deals/CreateDealSheet.tsx
'use client'

import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { DealCreateForm } from './deal-create-form'


export function CreateDealSheet() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Ny deal
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Skapa ny deal</SheetTitle>
        </SheetHeader>

        <DealCreateForm onSuccess={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}