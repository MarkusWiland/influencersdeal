'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, FileText, FileImage, Sparkles, Check } from 'lucide-react'
import Image from 'next/image'

interface Props {
  file: {
    file: File
    preview: string
    type: 'pdf' | 'image'
  }
}

const processingSteps = [
  { id: 1, label: 'Läser dokument...', duration: 1000 },
  { id: 2, label: 'Identifierar deal-information...', duration: 1500 },
  { id: 3, label: 'Extraherar detaljer...', duration: 1500 },
  { id: 4, label: 'Validerar data...', duration: 1000 }
]

export function ProcessingStep({ file }: Props) {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    let timeout: NodeJS.Timeout

    const advanceStep = () => {
      setCurrentStep(prev => {
        if (prev < processingSteps.length - 1) {
          timeout = setTimeout(advanceStep, processingSteps[prev + 1].duration)
          return prev + 1
        }
        return prev
      })
    }

    timeout = setTimeout(advanceStep, processingSteps[0].duration)

    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
          <Sparkles className="h-8 w-8 text-primary animate-pulse" />
        </div>
        <h1 className="text-2xl font-bold">AI analyserar din fil</h1>
        <p className="text-muted-foreground">
          Detta tar vanligtvis 5-10 sekunder
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* File preview */}
        <Card>
          <CardContent className="p-4">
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
                  <FileText className="h-16 w-16 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">{file.file.name}</p>
                </div>
              )}

              {/* Scanning animation overlay */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-x-0 h-1 bg-primary/50 animate-scan" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Processing steps */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-medium mb-4">Bearbetar...</h3>
            <ul className="space-y-4">
              {processingSteps.map((step, index) => {
                const isCompleted = index < currentStep
                const isCurrent = index === currentStep

                return (
                  <li key={step.id} className="flex items-center gap-3">
                    <div
                      className={`
                        h-6 w-6 rounded-full flex items-center justify-center shrink-0
                        transition-colors
                        ${isCompleted ? 'bg-primary text-primary-foreground' : ''}
                        ${isCurrent ? 'bg-primary/20' : ''}
                        ${!isCompleted && !isCurrent ? 'bg-muted' : ''}
                      `}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3" />
                      ) : isCurrent ? (
                        <Loader2 className="h-3 w-3 animate-spin text-primary" />
                      ) : (
                        <span className="text-xs text-muted-foreground">{step.id}</span>
                      )}
                    </div>
                    <span
                      className={`
                        text-sm
                        ${isCurrent ? 'text-foreground font-medium' : ''}
                        ${isCompleted ? 'text-muted-foreground' : ''}
                        ${!isCompleted && !isCurrent ? 'text-muted-foreground/50' : ''}
                      `}
                    >
                      {step.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Custom CSS for scan animation */}
      <style jsx>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}