import { MoreHorizontal } from 'lucide-react'

import { PriorityBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDueDate } from '@/lib/format'
import { cn } from '@/lib/utils'

import type { TaskRow } from '../types'

type TaskItemProps = {
  row: TaskRow
  canEdit: boolean
  onToggle: (id: string) => void
  onEdit: (row: TaskRow) => void
  onDelete: (row: TaskRow) => void
}

export function TaskItem({ row, canEdit, onToggle, onEdit, onDelete }: TaskItemProps) {
  const done = row.status === 'concluida'

  return (
    <li className="flex items-start gap-3 rounded-lg border p-3">
      <Checkbox
        checked={done}
        disabled={!canEdit}
        onCheckedChange={() => onToggle(row.id)}
        aria-label={done ? `Reabrir tarefa ${row.title}` : `Concluir tarefa ${row.title}`}
        className="mt-0.5"
      />

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn('font-medium', done && 'text-muted-foreground line-through')}>
            {row.title}
          </p>
          <PriorityBadge priority={row.priority} />
        </div>

        {row.description && (
          <p className="text-sm text-muted-foreground">{row.description}</p>
        )}

        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span>{row.contactName}</span>
          {row.leadTitle && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{row.leadTitle}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className={cn(row.overdue && 'font-medium text-destructive')}>
            {formatDueDate(row.dueDate)}
            {row.overdue && ' (atrasada)'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{row.assigneeName}</span>
        </p>
      </div>

      {canEdit && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Ações para ${row.title}`}>
              <MoreHorizontal aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onEdit(row)}>Editar</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onToggle(row.id)}>
              {done ? 'Reabrir' : 'Marcar como concluída'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => onDelete(row)}>
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}
