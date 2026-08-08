import { useDroppable } from '@dnd-kit/core'

import { formatCurrencyCompact } from '@/lib/format'
import { stageDotClass } from '@/lib/stage-colors'
import { cn } from '@/lib/utils'

import type { BoardColumn, BoardLead } from '../types'
import { LeadCard } from './lead-card'

type StageColumnProps = {
  column: BoardColumn
  onOpenLead: (lead: BoardLead) => void
  canDragLead: (lead: BoardLead) => boolean
}

export function StageColumn({ column, onOpenLead, canDragLead }: StageColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.stage.id })

  return (
    <section
      className="flex w-72 shrink-0 flex-col rounded-lg bg-muted/40"
      aria-label={`Etapa ${column.stage.name}`}
    >
      <header className="flex items-center gap-2 border-b px-3 py-2.5">
        <span
          className={cn('size-2.5 shrink-0 rounded-full', stageDotClass(column.stage.color))}
          aria-hidden="true"
        />
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{column.stage.name}</h2>
        <span className="rounded bg-background px-1.5 py-0.5 text-xs font-medium tabular-nums">
          {column.leads.length}
        </span>
      </header>

      <p className="px-3 py-1.5 text-xs text-muted-foreground tabular-nums">
        {formatCurrencyCompact(column.totalValue)}
      </p>

      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-40 flex-1 flex-col gap-2 rounded-b-lg p-2 transition-colors',
          isOver && 'bg-accent ring-2 ring-ring ring-inset',
        )}
      >
        {column.leads.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            onOpen={onOpenLead}
            canDrag={canDragLead(lead)}
          />
        ))}

        {column.leads.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            Solte um lead aqui
          </p>
        )}
      </div>
    </section>
  )
}
