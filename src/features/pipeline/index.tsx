import { KanbanSquare, Plus } from 'lucide-react'
import { useState } from 'react'

import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { canEditRecord } from '@/lib/permissions'
import { useCurrentUser } from '@/lib/session'

import { Board } from './components/board'
import { LeadDetailDialog } from './components/lead-detail-dialog'
import { NewLeadDialog } from './components/new-lead-dialog'
import { useBoard, useCreateLead, useLeadFormData, useMoveLead } from './hooks/use-board'
import type { BoardLead, NewLeadInput } from './types'

export function PipelinePage() {
  const currentUser = useCurrentUser()

  const [newLeadOpen, setNewLeadOpen] = useState(false)
  const [openLead, setOpenLead] = useState<BoardLead | null>(null)

  const boardQuery = useBoard()
  const formDataQuery = useLeadFormData()
  const moveMutation = useMoveLead()
  const createMutation = useCreateLead()

  const board = boardQuery.data
  const formData = formDataQuery.data

  const canDragLead = (lead: BoardLead) => canEditRecord(currentUser, lead.assignedTo)

  function handleMove(leadId: string, stageId: string) {
    moveMutation.mutate({ leadId, stageId }, { onSuccess: () => setOpenLead(null) })
  }

  function handleCreate(input: NewLeadInput) {
    createMutation.mutate(input, { onSuccess: () => setNewLeadOpen(false) })
  }

  const totalLeads = board?.columns.reduce((sum, column) => sum + column.leads.length, 0) ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Pipeline"
          description="Funil em kanban — arraste o card pela alça para mudar a etapa do lead."
        />
        <Button onClick={() => setNewLeadOpen(true)} disabled={!formData}>
          <Plus aria-hidden="true" />
          Novo lead
        </Button>
      </div>

      {boardQuery.isPending ? (
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96 w-72 shrink-0 rounded-lg" />
          ))}
        </div>
      ) : !board || totalLeads === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title="Nenhum lead no funil"
          description="Crie um lead a partir de um contato para começar a acompanhar a negociação."
          action={
            <Button onClick={() => setNewLeadOpen(true)} disabled={!formData}>
              <Plus aria-hidden="true" />
              Novo lead
            </Button>
          }
        />
      ) : (
        <Board
          board={board}
          onOpenLead={setOpenLead}
          onMoveLead={handleMove}
          canDragLead={canDragLead}
        />
      )}

      {formData && (
        <NewLeadDialog
          open={newLeadOpen}
          onOpenChange={setNewLeadOpen}
          formData={formData}
          pending={createMutation.isPending}
          onSubmit={handleCreate}
        />
      )}

      <LeadDetailDialog
        lead={openLead}
        onOpenChange={(open) => !open && setOpenLead(null)}
        stages={formData?.stages ?? []}
        canMove={openLead ? canEditRecord(currentUser, openLead.assignedTo) : false}
        pending={moveMutation.isPending}
        onMove={handleMove}
      />
    </div>
  )
}
