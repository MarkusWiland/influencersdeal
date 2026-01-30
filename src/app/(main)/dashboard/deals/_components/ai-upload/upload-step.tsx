'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, FileImage, FileText, AlertCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface Props {
  onFileSelect: (file: File) => void
  error: string | null
}

export function UploadStep({ onFileSelect, error }: Props) {
  const [isDragging, setIsDragging] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      onFileSelect(file)
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    noClick: true,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
    onDropAccepted: () => setIsDragging(false),
    onDropRejected: () => setIsDragging(false)
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Ladda upp kontrakt eller screenshot</h1>
        <p className="text-muted-foreground">
          Vår AI analyserar dokumentet och fyller i deal-informationen automatiskt
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Dropzone */}
      <Card
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed transition-colors cursor-pointer',
          isDragging && 'border-primary bg-primary/5',
          !isDragging && 'hover:border-primary/50'
        )}
      >
        <CardContent className="flex flex-col items-center justify-center py-16 px-8">
          <div
            className={cn(
              'h-16 w-16 rounded-full flex items-center justify-center mb-6 transition-colors',
              isDragging ? 'bg-primary/20' : 'bg-muted'
            )}
          >
            <Upload
              className={cn(
                'h-8 w-8 transition-colors',
                isDragging ? 'text-primary' : 'text-muted-foreground'
              )}
            />
          </div>

          <input {...getInputProps()} />

          <p className="text-lg font-medium mb-2">
            {isDragging ? 'Släpp filen här' : 'Dra och släpp din fil här'}
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            eller klicka för att välja fil
          </p>

          <Button onClick={open} size="lg">
            Välj fil
          </Button>

          <div className="flex items-center gap-6 mt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <FileImage className="h-4 w-4" />
              <span>PNG, JPG, WebP</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>PDF</span>
            </div>
            <span>Max 10MB</span>
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card>
        <CardContent className="py-4">
          <h3 className="font-medium mb-2">💡 Tips för bästa resultat</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Ladda upp hela kontraktet eller bekräftelsemailet</li>
            <li>• Se till att text är läsbar och inte suddig</li>
            <li>• Screenshots från DM/email fungerar utmärkt</li>
            <li>• Du kan alltid redigera informationen efteråt</li>
          </ul>
        </CardContent>
      </Card>

      {/* Back link */}
      <div className="flex justify-center">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/deals">
            <ArrowLeft className="h-4 w-4" />
            Tillbaka till deals
          </Link>
        </Button>
      </div>
    </div>
  )
}