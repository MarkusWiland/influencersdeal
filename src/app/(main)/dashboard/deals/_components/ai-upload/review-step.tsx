'use client'

import { useState, useCallback } from 'react'
import type { ParsedDealData } from './AIUploadWizard'
import { DealStatus, DealType, DeliverableStatus } from '@/generated/prisma'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  FileText,
  FileImage,
  Sparkles,
  AlertTriangle,
  Check,
  X,
  Plus,
  Loader2
} from 'lucide-react'
import Image from 'next/image'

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
  data: ParsedDealData
  file: {
    file: File
    preview: string
    type: 'pdf' | 'image'
  }
  onConfirm: (data: ParsedDealData) => Promise<void>
  onCancel: () => void
}

/* ---------- Helpers ---------- */

const toDateInput = (d: string | null): string => {
  if (!d) return ''
  try {
    return new Date(d).toISOString().slice(0, 10)
  } catch {
    return ''
  }
}

/* ---------- Component ---------- */

export function ReviewStep({ data, file, onConfirm, onCancel }: Props) {
  const [form, setForm] = useState<ParsedDealData>(data)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  /* Field setter */
  const setField = useCallback(<K extends keyof ParsedDealData>(
    key: K,
    value: ParsedDealData[K]
  ) => {
    setForm(f => ({ ...f, [key]: value }))
    setErrors(e => ({ ...e, [key]: '' }))
  }, [])

  /* Platform toggle */
  const togglePlatform = useCallback((platform: string) => {
    setForm(f => ({
      ...f,
      platforms: f.platforms.includes(platform)
        ? f.platforms.filter(p => p !== platform)
        : [...f.platforms, platform]
    }))
  }, [])

  /* Remove deliverable */
  const removeDeliverable = useCallback((index: number) => {
    setForm(f => ({
      ...f,
      deliverables: f.deliverables.filter((_, i) => i !== index)
    }))
  }, [])

  /* Submit */
  const handleSubmit = useCallback(async () => {
    const errs: Record<string, string> = {}
    if (!form.brand.trim()) errs.brand = 'Obligatoriskt'
    if (form.amount <= 0) errs.amount = 'Måste vara > 0'
    if (form.platforms.length === 0) errs.platforms = 'Välj minst en'

    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setIsSubmitting(true)
    try {
      await onConfirm(form)
    } finally {
      setIsSubmitting(false)
    }
  }, [form, onConfirm])

  const confidenceColor = form.confidence >= 0.8
    ? 'text-emerald-500'
    : form.confidence >= 0.5
    ? 'text-amber-500'
    : 'text-red-500'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/10 mb-4">
          <Check className="h-8 w-8 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold">Granska deal-information</h1>
        <p className="text-muted-foreground">
          Kontrollera att informationen stämmer och gör ändringar vid behov
        </p>
      </div>

      {/* Confidence indicator */}
      <div className="flex items-center justify-center gap-2">
        <Sparkles className={cn('h-4 w-4', confidenceColor)} />
        <span className="text-sm">
          AI-konfidens: <span className={cn('font-medium', confidenceColor)}>
            {Math.round(form.confidence * 100)}%
          </span>
        </span>
        {form.confidence < 0.7 && (
          <Badge variant="outline" className="text-amber-500 border-amber-500/30">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Dubbelkolla
          </Badge>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Deal-detaljer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <fieldset disabled={isSubmitting} className="space-y-4">
              {/* Brand */}
              <Field label="Brand / Företag *" error={errors.brand}>
                <Input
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
                      {CURRENCIES.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              {/* Type / Deadline */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Typ">
                  <Select
                    value={form.type}
                    onValueChange={v => setField('type', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(DEAL_TYPE_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Deadline">
                  <Input
                    type="date"
                    value={toDateInput(form.deadline)}
                    onChange={e => setField('deadline', e.target.value || null)}
                  />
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
              {form.deliverables.length > 0 && (
                <div className="space-y-2">
                  <Label>Deliverables ({form.deliverables.length})</Label>
                  <ul className="space-y-2">
                    {form.deliverables.map((d, index) => (
                      <li
                        key={index}
                        className="flex items-center gap-2 bg-muted rounded-md px-3 py-2"
                      >
                        <span className="flex-1 text-sm truncate">{d.description}</span>
                        <Badge variant="outline" className="text-xs">{d.platform}</Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => removeDeliverable(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </fieldset>
          </CardContent>
        </Card>

        {/* File preview sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Originalfil</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-[3/4] relative rounded-lg overflow-hidden bg-muted">
                {file.type === 'image' ? (
                  <Image
                    src={file.preview}
                    alt="Uploaded file"
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <FileText className="h-12 w-12 text-muted-foreground mb-2" />
                    <p className="text-xs text-muted-foreground text-center px-2">
                      {file.file.name}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Raw text preview */}
          {form.rawText && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Extraherad text</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-40 overflow-y-auto text-xs text-muted-foreground bg-muted rounded p-2">
                  {form.rawText}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Börja om
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Skapar deal...
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              Skapa deal
            </>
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