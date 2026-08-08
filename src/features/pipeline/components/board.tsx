import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState } from 'react'

import type { Board as BoardData, BoardLead } from '../types'
import { LeadCardPreview } from './lead-card'
import { StageColumn } from './stage-column'

type BoardProps = {
  board: BoardData
  onOpenLead: (lead: BoardLead) => void
  onMoveLead: (leadId: string, stageId: string) => void
  canDragLead: (lead: BoardLead) => boolean
}

export function Board({ board, onOpenLead, onMoveLead, canDragLead }: BoardProps) {
  const [activeLead, setActiveLead] = useState<BoardLead | null>(null)

  const sensors = useSensors(
    // A distância mínima evita que um clique simples vire arrasto.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  function handleDragStart(event: DragStartEvent) {
    const lead = event.active.data.current?.['lead'] as BoardLead | undefined
    setActiveLead(lead ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveLead(null)

    const { active, over } = event
    if (!over) return

    const lead = active.data.current?.['lead'] as BoardLead | undefined
    const targetStageId = String(over.id)

    if (!lead || lead.stageId === targetStageId) return

    onMoveLead(lead.id, targetStageId)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveLead(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {board.columns.map((column) => (
          <StageColumn
            key={column.stage.id}
            column={column}
            onOpenLead={onOpenLead}
            canDragLead={canDragLead}
          />
        ))}
      </div>

      <DragOverlay>{activeLead && <LeadCardPreview lead={activeLead} />}</DragOverlay>
    </DndContext>
  )
}
