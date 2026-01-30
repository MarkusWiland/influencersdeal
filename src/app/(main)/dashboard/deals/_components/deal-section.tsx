interface DealsSectionProps {
  title: string
  count: number
  muted?: boolean
  children: React.ReactNode
}

export function DealsSection({
  title,
  count,
  muted = false,
  children
}: DealsSectionProps) {
  return (
    <section>
      <header
        className={`flex items-center gap-2 mb-4 ${
          muted ? 'text-muted-foreground' : 'text-primary'
        }`}
      >
        <h2 className="font-semibold">{title}</h2>
        <span className="text-xs">({count})</span>
      </header>

      <div className="grid grid-cols-2 gap-4">
        {children}
      </div>
    </section>
  )
}
