import { useDraggable } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'

import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

import type { BoardLead } from '../types'

type LeadCardProps = {
  lead: BoardLead
  onOpen: (lead: BoardLead) => void
  /** Corretor não arrasta lead que não é dele. */
  canDrag: boolean
}

export function LeadCard({ lead, onOpen, canDrag }: LeadCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({
      id: lead.id,
      data: { lead },
      disabled: !canDrag,
    })

  return (
    <div
      ref={setNodeRef}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
          : undefined
      }
      className={cn(
        'flex items-start gap-1 rounded-lg border bg-card p-2 shadow-sm',
        isDragging && 'opacity-40',
      )}
    >
      {/* Alça dedicada: mantém o corpo do card clicável e o teclado funcional. */}
      {canDrag && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="mt-0.5 cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
          aria-label={`Arrastar lead ${lead.title}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onOpen(lead)}
        className="min-w-0 flex-1 space-y-1 rounded p-1 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <p className="truncate text-sm font-medium">{lead.title}</p>
        <p className="truncate text-xs text-muted-foreground">{lead.contactName}</p>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-xs font-medium tabular-nums">
            {formatCurrency(lead.estimatedValue)}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {lead.assigneeName.split(' ')[0]}
          </span>
        </div>
      </button>
    </div>
  )
}

/** Versão estática usada no DragOverlay. */
export function LeadCardPreview({ lead }: { lead: BoardLead }) {
  return (
    <div className="rounded-lg border bg-card p-3 shadow-lg">
      <p className="truncate text-sm font-medium">{lead.title}</p>
      <p className="truncate text-xs text-muted-foreground">{lead.contactName}</p>
      <p className="pt-1 text-xs font-medium tabular-nums">
        {formatCurrency(lead.estimatedValue)}
      </p>
    </div>
  )
}
