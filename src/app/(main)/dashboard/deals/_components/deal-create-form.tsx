'use client'

import { useState, useCallback } from 'react'
import { DealStatus, DealType, DeliverableStatus } from '@/generated/prisma'

import { Button } from '@/components/ui/button'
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
import { Loader2, Plus, X } from 'lucide-react'

import {
  STATUS_CONFIG,
  DEAL_TYPE_CONFIG,
  PLATFORMS,
  CURRENCIES,
  type Platform
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

/* ---------- Types ---------- */

interface Props {
  onSuccess: () => void
}

interface FormData {
  brand: string
  platforms: Platform[]
  amount: number
  currency: string
  deadline: Date | null
  status: DealStatus
  type: DealType
  notes: string | null
}

interface NewDeliverable {
  id: string
  description: string
  platform: Platform
  deadline: Date | null
}

/* ---------- Helpers ---------- */

const initialForm: FormData = {
  brand: '',
  platforms: ['instagram'],
  amount: 0,
  currency: 'SEK',
  deadline: null,
  status: DealStatus.inbox,
  type: DealType.paid,
  notes: null
}

const toDateInput = (d: Date | null): string =>
  d ? new Date(d).toISOString().slice(0, 10) : ''

const fromDateInput = (v: string): Date | null =>
  v ? new Date(v) : null

const createEmptyDeliverable = (): NewDeliverable => ({
  id: crypto.randomUUID(),
  description: '',
  platform: 'instagram',
  deadline: null
})

/* ---------- Component ---------- */

export function DealCreateForm({ onSuccess }: Props) {
  const [form, setForm] = useState<FormData>(initialForm)
  const [deliverables, setDeliverables] = useState<NewDeliverable[]>([])
  const [newDel, setNewDel] = useState(createEmptyDeliverable)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  /* Field setter */
  const setField = useCallback(<K extends keyof FormData>(
    key: K,
    value: FormData[K]
  ) => {
    setForm(f => ({ ...f, [key]: value }))
    setErrors(e => ({ ...e, [key]: '' }))
  }, [])

  /* Platform toggle */
  const togglePlatform = useCallback((platform: Platform) => {
    setForm(f => ({
      ...f,
      platforms: f.platforms.includes(platform)
        ? f.platforms.filter(p => p !== platform)
        : [...f.platforms, platform]
    }))
  }, [])

  /* Deliverable handlers */
  const addDeliverable = useCallback(() => {
    if (!newDel.description.trim()) return
    setDeliverables(d => [...d, newDel])
    setNewDel(createEmptyDeliverable())
  }, [newDel])

  const removeDeliverable = useCallback((id: string) => {
    setDeliverables(d => d.filter(x => x.id !== id))
  }, [])

  /* Submit */
  const handleSubmit = useCallback(async () => {
    // Validate
    const errs: Record<string, string> = {}
    if (!form.brand.trim()) errs.brand = 'Obligatoriskt'
    if (form.amount <= 0) errs.amount = 'Måste vara > 0'
    if (form.platforms.length === 0) errs.platforms = 'Välj minst en'

    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setIsLoading(true)

    try {
     // await createDealAction({
      //  ...form,
       // deliverables: deliverables.map(d => ({
       //   description: d.description,
        //  platform: d.platform,
       //   deadline: d.deadline,
       //   status: DeliverableStatus.pending
       // }))
     // })

      toast.success('Deal skapad!')
      onSuccess()
    } catch (error) {
      console.error('Create deal error:', error)
      toast.error('Kunde inte skapa deal')
    } finally {
      setIsLoading(false)
    }
  }, [form, deliverables, onSuccess])

  /* Render */
  return (
    <div className="space-y-6 py-6">
      <fieldset disabled={isLoading} className="space-y-4">
        {/* Brand */}
        <Field label="Brand / Företag *" error={errors.brand}>
          <Input
            placeholder="t.ex. Nike Sweden"
            value={form.brand}
            onChange={e => setField('brand', e.target.value)}
            className={cn(errors.brand && 'border-destructive')}
          />
        </Field>

        {/* Platforms */}
        <Field label="Plattformar *" error={errors.platforms}>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(platform => (
              <Button
                key={platform}
                type="button"
                size="sm"
                variant={form.platforms.includes(platform) ? 'default' : 'outline'}
                onClick={() => togglePlatform(platform)}
              >
                {platform}
              </Button>
            ))}
          </div>
        </Field>

        {/* Amount / Currency */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ersättning *" error={errors.amount}>
            <Input
              type="number"
              min={0}
              placeholder="0"
              value={form.amount || ''}
              onChange={e => setField('amount', Number(e.target.value))}
              className={cn(errors.amount && 'border-destructive')}
            />
          </Field>

          <Field label="Valuta">
            <Select value={form.currency} onValueChange={v => setField('currency', v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        {/* Type / Status */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Typ">
            <Select value={form.type} onValueChange={v => setField('type', v as DealType)}>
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

          <Field label="Status">
            <Select value={form.status} onValueChange={v => setField('status', v as DealStatus)}>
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
        </div>

        {/* Deadline */}
        <Field label="Deadline (valfritt)">
          <Input
            type="date"
            value={toDateInput(form.deadline)}
            onChange={e => setField('deadline', fromDateInput(e.target.value))}
          />
        </Field>

        {/* Notes */}
        <Field label="Anteckningar">
          <Textarea
            rows={2}
            placeholder="Kontaktperson, särskilda önskemål..."
            value={form.notes ?? ''}
            onChange={e => setField('notes', e.target.value || null)}
          />
        </Field>

        {/* Deliverables */}
        <div className="space-y-3">
          <Label>Deliverables ({deliverables.length})</Label>

          {deliverables.length > 0 && (
            <ul className="space-y-2">
              {deliverables.map(d => (
                <li
                  key={d.id}
                  className="flex items-center gap-2 bg-muted rounded-md px-3 py-2"
                >
                  <span className="flex-1 text-sm truncate">{d.description}</span>
                  <span className="text-xs text-muted-foreground">{d.platform}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => removeDeliverable(d.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex gap-2">
            <Input
              className="flex-1"
              placeholder="Lägg till deliverable..."
              value={newDel.description}
              onChange={e => setNewDel(d => ({ ...d, description: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && addDeliverable()}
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
      <div className="flex gap-3 pt-4 border-t">
        <Button
          className="flex-1"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Skapar...
            </>
          ) : (
            'Skapa deal'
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