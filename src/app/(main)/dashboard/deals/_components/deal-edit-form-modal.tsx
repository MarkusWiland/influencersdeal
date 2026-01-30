'use client'

import { useState, useCallback, useMemo } from 'react'
import type { DealWithRelations } from '@/types/deal'
import { DealStatus, DealType, Deliverable, DeliverableStatus } from '@/generated/prisma'

import { Button } from '@/components/ui/button'
import { DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { X, Plus, Loader2 } from 'lucide-react'

import { useDealStore } from '@/store/use-deal-store'
import {
  STATUS_CONFIG,
  DEAL_TYPE_CONFIG,
  PLATFORMS,
  CURRENCIES,
  type Platform
} from '@/lib/constants'
import { cn } from '@/lib/utils'

/* ---------- Types ---------- */

interface Props {
  deal: DealWithRelations
  onCancel: () => void
}

interface NewDeliverable {
  id: string
  description: string
  platform: Platform
  deadline: Date | null
  status: DeliverableStatus
  dealId: string
  createdAt: Date
  updatedAt: Date
}

/* ---------- Helpers ---------- */

const toDateInput = (d: Date | null | undefined): string => {
  if (!d) return ''
  try {
    return new Date(d).toISOString().slice(0, 10)
  } catch {
    return ''
  }
}

const fromDateInput = (v: string): Date | null => {
  if (!v) return null
  const date = new Date(v)
  return isNaN(date.getTime()) ? null : date
}

const createDeliverable = (dealId: string): NewDeliverable => {
  const now = new Date()
  return {
    id: crypto.randomUUID(),
    description: '',
    platform: PLATFORMS[0],
    deadline: null,
    status: DeliverableStatus.pending,
    dealId,
    createdAt: now,
    updatedAt: now
  }
}
/* ---------- Component ---------- */

export function DealEditForm({ deal, onCancel }: Props) {
  /* Store */
  const updateDeal = useDealStore(s => s.updateDeal)
  const isLoading = useDealStore(s => s.isLoading)

  /* Local state */
  const [form, setForm] = useState(() => structuredClone(deal))
  const [newDel, setNewDel] = useState(() => createDeliverable(deal.id))
  const [errors, setErrors] = useState<Record<string, string>>({})

  /* Derived */
  const hasChanges = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(deal),
    [form, deal]
  )

  /* Handlers */
  const setField = useCallback(
    <K extends keyof DealWithRelations>(key: K, value: DealWithRelations[K]) => {
      setForm(f => ({ ...f, [key]: value }))
      setErrors(e => ({ ...e, [key]: '' }))
    },
    []
  )

  const togglePlatform = useCallback((platform: Platform) => {
    setForm(f => ({
      ...f,
      platforms: f.platforms.includes(platform)
        ? f.platforms.filter(p => p !== platform)
        : [...f.platforms, platform]
    }))
  }, [])

  const addDeliverable = useCallback(() => {
    if (!newDel.description.trim()) return
    setForm(f => ({
      ...f,
      deliverables: [...f.deliverables, newDel as Deliverable]
    }))
    setNewDel(createDeliverable(deal.id))
  }, [newDel, deal.id])

  const removeDeliverable = useCallback((id: string) => {
    setForm(f => ({
      ...f,
      deliverables: f.deliverables.filter(d => d.id !== id)
    }))
  }, [])

  const handleSave = useCallback(async () => {
    const errs: Record<string, string> = {}
    if (!form.brand.trim()) errs.brand = 'Obligatoriskt'
    if (form.amount <= 0) errs.amount = 'Måste vara > 0'
    if (form.platforms.length === 0) errs.platforms = 'Välj minst en'

    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    const success = await updateDeal(form)
    if (success) onCancel()
  }, [form, updateDeal, onCancel])

  /* Render */
  return (
    <div className="space-y-5">
      <DialogHeader>
        <DialogTitle>Redigera deal</DialogTitle>
      </DialogHeader>

      <fieldset disabled={isLoading} className="space-y-4">
        {/* Brand */}
        <Field label="Brand *" error={errors.brand}>
          <Input
            value={form.brand}
            onChange={e => setField('brand', e.target.value)}
            className={cn(errors.brand && 'border-destructive')}
          />
        </Field>

        {/* Platforms */}
        <Field label="Plattformar *" error={errors.platforms}>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(platform => {
              const isActive = form.platforms.includes(platform)
              return (
                <Button
                  key={platform}
                  type="button"
                  size="sm"
                  variant={isActive ? 'default' : 'outline'}
                  onClick={() => togglePlatform(platform)}
                >
                  {platform}
                </Button>
              )
            })}
          </div>
        </Field>

        {/* Amount / Currency / Deadline */}
        <div className="grid grid-cols-3 gap-3">
          <Field label="Ersättning *" error={errors.amount}>
            <Input
              type="number"
              min={0}
              value={form.amount}
              onChange={e => setField('amount', Number(e.target.value))}
              className={cn(errors.amount && 'border-destructive')}
            />
          </Field>

          <Field label="Valuta">
            <Select
              value={form.currency}
              onValueChange={v => setField('currency', v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map(currency => (
                  <SelectItem key={currency} value={currency}>
                    {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Deadline">
            <Input
              type="date"
              value={toDateInput(form.deadline)}
              onChange={e => setField('deadline', fromDateInput(e.target.value))}
            />
          </Field>
        </div>

        {/* Status / Type */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <Select
              value={form.status}
              onValueChange={v => setField('status', v as DealStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <span className="flex items-center gap-2">
                      <config.icon className="h-3 w-3" />
                      {config.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Typ">
            <Select
              value={form.type}
              onValueChange={v => setField('type', v as DealType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(DEAL_TYPE_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <span className="flex items-center gap-2">
                      <config.icon className="h-3 w-3" />
                      {config.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        {/* Notes */}
        <Field label="Anteckningar">
          <Textarea
            rows={2}
            value={form.notes ?? ''}
            onChange={e => setField('notes', e.target.value || null)}
          />
        </Field>

        {/* Deliverables */}
        <div className="space-y-2">
          <Label>Deliverables ({form.deliverables.length})</Label>

          {form.deliverables.length > 0 && (
            <ul className="space-y-2">
              {form.deliverables.map(d => (
                <li
                  key={d.id}
                  className="flex items-center gap-2 bg-muted rounded-md px-3 py-2"
                >
                  <span className="flex-1 text-sm truncate">{d.description}</span>
                  <span className="text-xs text-muted-foreground">{d.platform}</span>
                  {d.deadline && (
                    <span className="text-xs text-muted-foreground">
                      {toDateInput(d.deadline)}
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => removeDeliverable(d.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {/* Add deliverable */}
          <div className="flex gap-2">
            <Input
              className="flex-1"
              placeholder="Ny deliverable..."
              value={newDel.description}
              onChange={e => setNewDel(d => ({ ...d, description: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && addDeliverable()}
            />

            <Select
              value={newDel.platform}
              onValueChange={v => setNewDel(d => ({ ...d, platform: v as Platform }))}
            >
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PLATFORMS.map(p => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="date"
              className="w-36"
              value={toDateInput(newDel.deadline)}
              onChange={e => setNewDel(d => ({ ...d, deadline: fromDateInput(e.target.value) }))}
            />

            <Button
              type="button"
              variant="secondary"
              size="icon"
              disabled={!newDel.description.trim()}
              onClick={addDeliverable}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </fieldset>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          Avbryt
        </Button>
        <Button onClick={handleSave} disabled={isLoading || !hasChanges}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sparar...
            </>
          ) : (
            'Spara'
          )}
        </Button>
      </div>
    </div>
  )
}

/* ---------- Field wrapper ---------- */

function Field({
  label,
  error,
  children
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}