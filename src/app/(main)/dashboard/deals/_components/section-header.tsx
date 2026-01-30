import { ChevronDown, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Props {
  icon: React.ReactNode
  title: string
  count: number
  expanded?: boolean
  onToggle?: () => void
}

export function SectionHeader({
  icon,
  title,
  count,
  expanded = true,
  onToggle
}: Props) {
  return (
    <div className="flex items-center gap-2">
      {onToggle && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onToggle}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      )}
      {icon}
      <h2 className="font-semibold">{title}</h2>
      <Badge variant="secondary" className="ml-1">
        {count}
      </Badge>
    </div>
  )
}