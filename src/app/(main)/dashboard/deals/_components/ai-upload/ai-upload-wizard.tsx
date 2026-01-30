'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { DealWithRelations } from '@/types/deal'

import { UploadStep } from './UploadStep'
import { ProcessingStep } from './ProcessingStep'
import { ReviewStep } from './ReviewStep'
import { SuccessStep } from './SuccessStep'

import { parseFileWithAI } from '@/lib/ai/parse-deal'
import { createDealAction } from '@/app/(main)/dashboard/deals/actions'
import { toast } from 'sonner'

/* ---------- Types ---------- */

type Step = 'upload' | 'processing' | 'review' | 'success'

export interface ParsedDealData {
  brand: string
  amount: number
  currency: string
  type: string
  platforms: string[]
  deadline: string | null
  notes: string | null
  deliverables: Array<{
    description: string
    platform: string
    deadline: string | null
  }>
  confidence: number
  rawText?: string
}

interface UploadedFile {
  file: File
  preview: string
  type: 'pdf' | 'image'
}

/* ---------- Component ---------- */

export function AIUploadWizard() {
  const router = useRouter()

  const [step, setStep] = useState<Step>('upload')
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null)
  const [parsedData, setParsedData] = useState<ParsedDealData | null>(null)
  const [createdDeal, setCreatedDeal] = useState<DealWithRelations | null>(null)
  const [error, setError] = useState<string | null>(null)

  /* Handle file upload */
  const handleFileSelect = useCallback(async (file: File) => {
    const isImage = file.type.startsWith('image/')
    const isPdf = file.type === 'application/pdf'

    if (!isImage && !isPdf) {
      toast.error('Endast bilder och PDF-filer stöds')
      return
    }

    // Create preview URL
    const preview = URL.createObjectURL(file)

    setUploadedFile({
      file,
      preview,
      type: isPdf ? 'pdf' : 'image'
    })

    // Start processing
    setStep('processing')
    setError(null)

    try {
      const result = await parseFileWithAI(file)
      setParsedData(result)
      setStep('review')
    } catch (err) {
      console.error('AI parsing error:', err)
      setError('Kunde inte analysera filen. Försök igen eller skapa manuellt.')
      setStep('upload')
    }
  }, [])

  /* Handle deal creation */
  const handleCreateDeal = useCallback(async (data: ParsedDealData) => {
    try {
      const deal = await createDealAction({
        brand: data.brand,
        amount: data.amount,
        currency: data.currency,
        type: data.type as any,
        platforms: data.platforms,
        deadline: data.deadline ? new Date(data.deadline) : null,
        notes: data.notes,
        status: 'inbox',
        source: 'ai_upload',
        deliverables: data.deliverables.map(d => ({
          description: d.description,
          platform: d.platform,
          deadline: d.deadline ? new Date(d.deadline) : null,
          status: 'pending'
        }))
      })

      setCreatedDeal(deal)
      setStep('success')
      toast.success('Deal skapad!')
    } catch (err) {
      console.error('Create deal error:', err)
      toast.error('Kunde inte skapa deal')
    }
  }, [])

  /* Reset wizard */
  const handleReset = useCallback(() => {
    if (uploadedFile?.preview) {
      URL.revokeObjectURL(uploadedFile.preview)
    }
    setUploadedFile(null)
    setParsedData(null)
    setCreatedDeal(null)
    setError(null)
    setStep('upload')
  }, [uploadedFile])

  /* Navigate to deals */
  const handleGoToDeals = useCallback(() => {
    router.push('/dashboard/deals')
  }, [router])

  /* Render current step */
  return (
    <div className="space-y-8">
      {/* Progress indicator */}
      <StepIndicator currentStep={step} />

      {/* Step content */}
      {step === 'upload' && (
        <UploadStep
          onFileSelect={handleFileSelect}
          error={error}
        />
      )}

      {step === 'processing' && uploadedFile && (
        <ProcessingStep
          file={uploadedFile}
        />
      )}

      {step === 'review' && parsedData && uploadedFile && (
        <ReviewStep
          data={parsedData}
          file={uploadedFile}
          onConfirm={handleCreateDeal}
          onCancel={handleReset}
        />
      )}

      {step === 'success' && createdDeal && (
        <SuccessStep
          deal={createdDeal}
          onCreateAnother={handleReset}
          onGoToDeals={handleGoToDeals}
        />
      )}
    </div>
  )
}

/* ---------- Step Indicator ---------- */

function StepIndicator({ currentStep }: { currentStep: Step }) {
  const steps = [
    { id: 'upload', label: 'Ladda upp' },
    { id: 'processing', label: 'Analyserar' },
    { id: 'review', label: 'Granska' },
    { id: 'success', label: 'Klart' }
  ]

  const currentIndex = steps.findIndex(s => s.id === currentStep)

  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((step, index) => {
        const isActive = index === currentIndex
        const isCompleted = index < currentIndex

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`
                  h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium
                  transition-colors
                  ${isCompleted ? 'bg-primary text-primary-foreground' : ''}
                  ${isActive ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                  ${!isActive && !isCompleted ? 'bg-muted text-muted-foreground' : ''}
                `}
              >
                {isCompleted ? '✓' : index + 1}
              </div>
              <span
                className={`
                  text-sm hidden sm:block
                  ${isActive ? 'font-medium text-foreground' : 'text-muted-foreground'}
                `}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`
                  w-12 h-0.5 mx-2
                  ${isCompleted ? 'bg-primary' : 'bg-muted'}
                `}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}