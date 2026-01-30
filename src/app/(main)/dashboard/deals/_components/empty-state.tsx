import { FileX } from 'lucide-react'

interface Props {
  title: string
  description: string
  action?: React.ReactNode
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <div className="mb-4 rounded-full bg-muted p-4">
        <FileX className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mb-6 mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {action}
    </div>
  )
}