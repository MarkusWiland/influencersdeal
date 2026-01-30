import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { toast } from 'sonner'
import {
  DealStatus,
  DeliverableStatus,
  TimelineEventType
} from '@/generated/prisma'
import type { DealWithRelations } from '@/types/deal'
import {
  changeDealStatus,
  toggleDeliverable as toggleDeliverableAction,
  updateDealAction
} from '@/app/(main)/dashboard/deals/actions'
import { STATUS_CONFIG } from '@/lib/constants'

// ============================================================================
// TYPES
// ============================================================================

interface DealState {
  // State
  selectedDeal: DealWithRelations | null
  isLoading: boolean
  pendingOperations: Set<string> // Track what's in-flight

  // Actions
  openDeal: (deal: DealWithRelations) => void
  closeDeal: () => void
  updateDeal: (deal: DealWithRelations) => Promise<boolean>
  changeStatus: (status: DealStatus) => Promise<boolean>
  toggleDeliverable: (id: string) => Promise<boolean>
  
  // Internal
  _setLoading: (key: string, loading: boolean) => void
}

// ============================================================================
// HELPERS
// ============================================================================

const createTimelineEvent = (dealId: string, message: string) => ({
  id: crypto.randomUUID(),
  type: TimelineEventType.status_changed,
  message,
  createdAt: new Date(),
  dealId
})

const logError = (context: string, error: unknown) => {
  console.error(`[DealStore] ${context}:`, error)
  // I produktion: skicka till Sentry, LogRocket, etc.
}

// ============================================================================
// STORE
// ============================================================================

export const useDealStore = create<DealState>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      // --------------------------------------------
      // STATE
      // --------------------------------------------
      selectedDeal: null,
      isLoading: false,
      pendingOperations: new Set(),

      // --------------------------------------------
      // INTERNAL: Loading state per operation
      // --------------------------------------------
      _setLoading(key, loading) {
        set(state => {
          const ops = new Set(state.pendingOperations)
          loading ? ops.add(key) : ops.delete(key)
          return { 
            pendingOperations: ops,
            isLoading: ops.size > 0 
          }
        })
      },

      // --------------------------------------------
      // OPEN / CLOSE
      // --------------------------------------------
      openDeal(deal) {
        if (!deal?.id) {
          console.warn('[DealStore] Attempted to open invalid deal')
          return
        }
        set({ selectedDeal: structuredClone(deal) })
      },

      closeDeal() {
        // Avbryt inte om något sparas
        const { pendingOperations } = get()
        if (pendingOperations.size > 0) {
          toast.warning('Vänta tills ändringarna sparats')
          return
        }
        set({ selectedDeal: null })
      },

      // --------------------------------------------
      // FULL UPDATE (EDIT FORM)
      // --------------------------------------------
      async updateDeal(updated) {
        const { selectedDeal, _setLoading, pendingOperations } = get()
        
        // Guards
        if (!selectedDeal || !updated?.id) return false
        if (pendingOperations.has('update')) {
          toast.warning('Sparar redan...')
          return false
        }
        if (updated.id !== selectedDeal.id) {
          logError('updateDeal', 'ID mismatch')
          return false
        }

        const previous = structuredClone(selectedDeal)
        const operationKey = 'update'

        // Optimistic update
        _setLoading(operationKey, true)
        set({ selectedDeal: structuredClone(updated) })

        try {
          await updateDealAction(updated)
          toast.success('Deal uppdaterad')
          return true
        } catch (error) {
          logError('updateDeal', error)
          set({ selectedDeal: previous })
          toast.error('Kunde inte spara ändringar')
          return false
        } finally {
          _setLoading(operationKey, false)
        }
      },

      // --------------------------------------------
      // STATUS CHANGE
      // --------------------------------------------
      async changeStatus(status) {
        const { selectedDeal, _setLoading, pendingOperations } = get()

        // Guards
        if (!selectedDeal) return false
        if (selectedDeal.status === status) return true // Already correct
        if (!Object.keys(STATUS_CONFIG).includes(status)) {
          logError('changeStatus', `Invalid status: ${status}`)
          return false
        }
        
        const operationKey = `status-${status}`
        if (pendingOperations.has(operationKey)) return false

        const previous = structuredClone(selectedDeal)
        const label = STATUS_CONFIG[status].label

        // Optimistic update
        _setLoading(operationKey, true)
        set({
          selectedDeal: {
            ...selectedDeal,
            status,
            paidAt: status === DealStatus.paid ? new Date() : selectedDeal.paidAt,
            archivedAt: status === DealStatus.archived ? new Date() : selectedDeal.archivedAt,
            timeline: [
              ...selectedDeal.timeline,
              createTimelineEvent(selectedDeal.id, `Status ändrad till ${label}`)
            ]
          }
        })

        try {
          await changeDealStatus(selectedDeal.id, status)
          return true
        } catch (error) {
          logError('changeStatus', error)
          set({ selectedDeal: previous })
          toast.error('Kunde inte uppdatera status')
          return false
        } finally {
          _setLoading(operationKey, false)
        }
      },

      // --------------------------------------------
      // DELIVERABLE TOGGLE
      // --------------------------------------------
      async toggleDeliverable(deliverableId) {
        const { selectedDeal, _setLoading, pendingOperations } = get()

        // Guards
        if (!selectedDeal) return false
        if (!deliverableId) return false
        
        const deliverable = selectedDeal.deliverables.find(d => d.id === deliverableId)
        if (!deliverable) {
          logError('toggleDeliverable', `Deliverable not found: ${deliverableId}`)
          return false
        }

        const operationKey = `deliverable-${deliverableId}`
        if (pendingOperations.has(operationKey)) return false

        const previous = structuredClone(selectedDeal)
        const newStatus = deliverable.status === DeliverableStatus.done
          ? DeliverableStatus.pending
          : DeliverableStatus.done

        // Optimistic update
        _setLoading(operationKey, true)
        set({
          selectedDeal: {
            ...selectedDeal,
            deliverables: selectedDeal.deliverables.map(d =>
              d.id === deliverableId ? { ...d, status: newStatus } : d
            )
          }
        })

        try {
          await toggleDeliverableAction(deliverableId)
          return true
        } catch (error) {
          logError('toggleDeliverable', error)
          set({ selectedDeal: previous })
          toast.error('Kunde inte uppdatera deliverable')
          return false
        } finally {
          _setLoading(operationKey, false)
        }
      }
    })),
    { name: 'DealStore' } // DevTools name
  )
)

// ============================================================================
// SELECTORS (för optimerad re-rendering)
// ============================================================================

export const useDeal = () => useDealStore(state => state.selectedDeal)
export const useDealLoading = () => useDealStore(state => state.isLoading)
export const useDealActions = () => useDealStore(state => ({
  openDeal: state.openDeal,
  closeDeal: state.closeDeal,
  updateDeal: state.updateDeal,
  changeStatus: state.changeStatus,
  toggleDeliverable: state.toggleDeliverable
}))

// Specifik selector för deliverables (undvik onödiga re-renders)
export const useDeliverables = () => 
  useDealStore(state => state.selectedDeal?.deliverables ?? [])