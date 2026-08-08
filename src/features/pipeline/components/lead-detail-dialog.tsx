import { LeadStatusBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency, formatDate } from '@/lib/format'
import type { PipelineStage } from '@/types'

import type { BoardLead } from '../types'

type LeadDetailDialogProps = {
  lead: BoardLead | null
  onOpenChange: (open: boolean) => void
  stages: PipelineStage[]
  /** Corretor não move lead alheio. */
  canMove: boolean
  pending: boolean
  onMove: (leadId: string, stageId: string) => void
}

export function LeadDetailDialog({
  lead,
  onOpenChange,
  stages,
  canMove,
  pending,
  onMove,
}: LeadDetailDialogProps) {
  return (
    <Dialog open={lead !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {lead && (
          <>
            <DialogHeader>
              <DialogTitle>{lead.title}</DialogTitle>
              <DialogDescription>Contato: {lead.contactName}</DialogDescription>
            </DialogHeader>

            <dl className="divide-y rounded-lg border text-sm">
              <div className="flex items-center justify-between gap-4 px-3 py-2">
                <dt className="text-muted-foreground">Valor estimado</dt>
                <dd className="font-medium tabular-nums">{formatCurrency(lead.estimatedValue)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-3 py-2">
                <dt className="text-muted-foreground">Responsável</dt>
                <dd className="font-medium">{lead.assigneeName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-3 py-2">
                <dt className="text-muted-foreground">Situação</dt>
                <dd>
                  <LeadStatusBadge status={lead.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-3 py-2">
                <dt className="text-muted-foreground">Criado em</dt>
                <dd className="font-medium">{formatDate(lead.createdAt)}</dd>
              </div>
              {lead.closedAt && (
                <div className="flex items-center justify-between gap-4 px-3 py-2">
                  <dt className="text-muted-foreground">Fechado em</dt>
                  <dd className="font-medium">{formatDate(lead.closedAt)}</dd>
                </div>
              )}
            </dl>

            <div className="space-y-2">
              <Label htmlFor="lead-move-stage">Etapa</Label>
              <Select
                value={lead.stageId}
                disabled={!canMove || pending}
                onValueChange={(stageId) => onMove(lead.id, stageId)}
              >
                <SelectTrigger id="lead-move-stage" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!canMove && (
                <p className="text-xs text-muted-foreground">
                  Só o responsável pelo lead pode movê-lo.
                </p>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
