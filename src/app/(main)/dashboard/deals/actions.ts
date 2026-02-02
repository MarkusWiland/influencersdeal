'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { DealStatus, DeliverableStatus, Plan, TimelineEventType } from '@/generated/prisma'
import { DEAL_STATUS_LABELS } from '@/lib/status-label'
import { CreateDealInput, DealWithRelations } from '@/types/deal'
import { assertCanCreateDeal } from '@/lib/can-create-deal'
import { getServerSession } from '@/lib/get-session'



export async function changeDealStatus(
  dealId: string,
  status: DealStatus
) {
  const label = DEAL_STATUS_LABELS[status]

  await prisma.$transaction(async tx => {
    await tx.deal.update({
      where: { id: dealId },
      data: { status }
    })

    await tx.timelineEvent.create({
      data: {
        dealId,
        type: TimelineEventType.status_changed,
        message: `Status ändrad till ${label}`
      }
    })
  })
  if(status === DealStatus.archived) {
    await prisma.deal.update({
      where: { id: dealId },
      data: { archivedAt: new Date() }
    })
  }

  revalidatePath('/dashboard')
  revalidatePath('/deals')
  revalidatePath('/history')
}

export async function toggleDeliverable(deliverableId: string) {
  const deliverable = await prisma.deliverable.findUnique({
    where: { id: deliverableId }
  })

  if (!deliverable) return

  const newStatus =
    deliverable.status === DeliverableStatus.done
      ? DeliverableStatus.pending
      : DeliverableStatus.done

  await prisma.$transaction(async tx => {
    await tx.deliverable.update({
      where: { id: deliverableId },
      data: { status: newStatus }
    })

    await tx.timelineEvent.create({
      data: {
        dealId: deliverable.dealId,
        type: TimelineEventType.deliverable_done,
        message: 'Deliverable uppdaterad'
      }
    })
  })

  revalidatePath('/dashboard')
  revalidatePath('/deals')
}



export async function updateDealAction(deal: DealWithRelations) {
  await prisma.$transaction(async tx => {
    const existing = await tx.deal.findUnique({
      where: { id: deal.id },
      include: { deliverables: true }
    })

    if (!existing) throw new Error('Deal not found')

    /* ---------------- Deal fields ---------------- */

    const dealChanges: Record<string, any> = {}
    const timelineMessages: string[] = []

    if (existing.brand !== deal.brand) {
      dealChanges.brand = deal.brand
      timelineMessages.push('Brand uppdaterad')
    }

    if (existing.amount !== deal.amount) {
      dealChanges.amount = deal.amount
      timelineMessages.push('Ersättning uppdaterad')
    }

    if (
      String(existing.deadline) !== String(deal.deadline)
    ) {
      dealChanges.deadline = deal.deadline
      timelineMessages.push('Deadline uppdaterad')
    }

    if (existing.notes !== deal.notes) {
      dealChanges.notes = deal.notes
      timelineMessages.push('Anteckningar uppdaterade')
    }

    if (Object.keys(dealChanges).length > 0) {
      await tx.deal.update({
        where: { id: deal.id },
        data: dealChanges
      })
    }

    /* ---------------- Deliverables ---------------- */

    const existingMap = new Map(
      existing.deliverables.map(d => [d.id, d])
    )

    for (const d of deal.deliverables) {
      if (!existingMap.has(d.id)) {
        await tx.deliverable.create({
          data: {
            dealId: deal.id,
            description: d.description,
            platform: d.platform,
            deadline: d.deadline,
            status: d.status
          }
        })
        timelineMessages.push(
          `Deliverable tillagd: ${d.description}`
        )
      }
    }

    for (const d of existing.deliverables) {
      if (!deal.deliverables.find(x => x.id === d.id)) {
        await tx.deliverable.delete({
          where: { id: d.id }
        })
        timelineMessages.push(
          `Deliverable borttagen: ${d.description}`
        )
      }
    }

    /* ---------------- Timeline ---------------- */

    if (timelineMessages.length > 0) {
      await tx.timelineEvent.createMany({
        data: timelineMessages.map(msg => ({
          dealId: deal.id,
          type: TimelineEventType.updated,
          message: msg
        }))
      })
    }
  })

  revalidatePath('/dashboard')
  revalidatePath('/deals')
}

export async function createDealAction(input: CreateDealInput) {
  const session = await getServerSession()
  if (!session?.user?.id) {
    throw new Error('UNAUTHORIZED')
  }

  const userId = session.user.id

  // 🔒 HARD STOP – deal limit
  await assertCanCreateDeal(userId)

  await prisma.$transaction(async tx => {
    const deal = await tx.deal.create({
      data: {
        brand: input.brand,
        platforms: input.platforms,
        amount: input.amount,
        currency: input.currency,
        deadline: input.deadline,
        status: input.status,
        type: input.type,
        notes: input.notes,
        userId
      }
    })

    if (input.deliverables.length > 0) {
      await tx.deliverable.createMany({
        data: input.deliverables.map(d => ({
          dealId: deal.id,
          description: d.description,
          platform: d.platform,
          // Prisma expects deadline as string | Date (no null)
          deadline: d.deadline ?? undefined,
          status: d.status
        }))
      })
    }

    // 🔢 VIKTIGT – öka totalDealsCreated
    await tx.user.update({
      where: { id: userId },
      data: {
        totalDealsCreated: { increment: 1 }
      }
    })
  })

  revalidatePath('/dashboard')
  revalidatePath('/deals')
}

export async function deleteDealAction(dealId: string) {
  const session = await getServerSession()
  if (!session?.user?.id) {
    throw new Error('UNAUTHORIZED')
  }

  const userId = session.user.id

  const deal = await prisma.deal.findUnique({
    where: { id: dealId },
    select: { id: true, userId: true },
  })

  if (!deal || deal.userId !== userId) {
    throw new Error('NOT_FOUND')
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  })

  if (!user) throw new Error('USER_NOT_FOUND')

  const isFree = user.subscription?.plan === Plan.free
  const isHardLocked =
    isFree && user.totalDealsCreated >= 3

  // 🧠 Tillåt delete, men tala om konsekvensen
  await prisma.deal.delete({
    where: { id: dealId },
  })

  revalidatePath('/dashboard')
  revalidatePath('/deals')

  return {
    success: true,
    lockedFromCreatingNew: isHardLocked,
  }
}