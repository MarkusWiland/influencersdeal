'use client'

import { useState, useCallback } from 'react'
import {
  DealStatus,
  DealType,
  DeliverableStatus
} from '@/generated/prisma'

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
  type Platform,
  type Currency
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { createDealAction } from '../actions'

/* ---------- Types ---------- */

interface Props {
  onSuccess: () => void
}

interface FormData {
  brand: string
  platforms: Platform[]
  amount: number
  currency: Currency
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

const toDateInput = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : ''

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
  const [newDel, setNewDel] = useState<NewDeliverable>(createEmptyDeliverable)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const setField = useCallback(
    <K extends keyof FormData>(key: K, value: FormData[K]) => {
      setForm(f => ({ ...f, [key]: value }))
      setErrors(e => ({ ...e, [key]: '' }))
    },
    []
  )

  const togglePlatform = (platform: Platform) => {
    setForm(f => ({
      ...f,
      platforms: f.platforms.includes(platform)
        ? f.platforms.filter(p => p !== platform)
        : [...f.platforms, platform]
    }))
  }

  const addDeliverable = () => {
    if (!newDel.description.trim()) return
    setDeliverables(d => [...d, newDel])
    setNewDel(createEmptyDeliverable())
  }

  const removeDeliverable = (id: string) => {
    setDeliverables(d => d.filter(x => x.id !== id))
  }

  const handleSubmit = async () => {
    const errs: Record<string, string> = {}

    if (!form.brand.trim()) errs.brand = 'Obligatoriskt'
    if (form.amount <= 0) errs.amount = 'Måste vara > 0'
    if (form.platforms.length === 0)
      errs.platforms = 'Välj minst en'

    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setIsLoading(true)

    try {
      await createDealAction({
        ...form,
        deliverables: deliverables.map(d => ({
          description: d.description,
          platform: d.platform,
          deadline: d.deadline,
          status: DeliverableStatus.pending
        }))
      })

      toast.success('Deal skapad')
      onSuccess()
    } catch (err: any) {
      if (err.message === 'DEAL_LIMIT_REACHED') {
        toast.error('Du har nått gränsen för gratisplanen')
      } else {
        toast.error('Kunde inte skapa deal')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 py-6">
      <fieldset disabled={isLoading} className="space-y-4">
        <Field label="Brand / Företag *" error={errors.brand}>
          <Input
            value={form.brand}
            onChange={e => setField('brand', e.target.value)}
            className={cn(errors.brand && 'border-destructive')}
          />
        </Field>

        <Field label="Plattformar *" error={errors.platforms}>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <Button
                key={p}
                size="sm"
                variant={
                  form.platforms.includes(p)
                    ? 'default'
                    : 'outline'
                }
                onClick={() => togglePlatform(p)}
              >
                {p}
              </Button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Ersättning *" error={errors.amount}>
            <Input
              type="number"
              min={0}
              value={form.amount || ''}
              onChange={e =>
                setField('amount', Number(e.target.value))
              }
            />
          </Field>

          <Field label="Valuta">
            <Select
              value={form.currency}
              onValueChange={v =>
                setField('currency', v as Currency)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map(c => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field label="Deadline (valfritt)">
          <Input
            type="date"
            value={toDateInput(form.deadline)}
            onChange={e =>
              setField(
                'deadline',
                fromDateInput(e.target.value)
              )
            }
          />
        </Field>

        <Field label="Anteckningar">
          <Textarea
            value={form.notes ?? ''}
            onChange={e =>
              setField('notes', e.target.value || null)
            }
          />
        </Field>

        {/* Deliverables */}
        <div className="space-y-3">
          <Label>Deliverables ({deliverables.length})</Label>

          {deliverables.map(d => (
            <div
              key={d.id}
              className="flex items-center gap-2 bg-muted px-3 py-2 rounded-md"
            >
              <span className="flex-1 text-sm">
                {d.description}
              </span>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => removeDeliverable(d.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <div className="flex gap-2">
            <Input
              placeholder="Ny deliverable"
              value={newDel.description}
              onChange={e =>
                setNewDel(d => ({
                  ...d,
                  description: e.target.value
                }))
              }
            />
            <Button
              size="icon"
              disabled={!newDel.description.trim()}
              onClick={addDeliverable}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </fieldset>

      <Button
        className="w-full"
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
  )
}

/* ---------- Field ---------- */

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
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  )
}
