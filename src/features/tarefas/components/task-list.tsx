import type { TaskRow } from '../types'
import { TaskItem } from './task-item'

type TaskListProps = {
  rows: TaskRow[]
  canEdit: (row: TaskRow) => boolean
  onToggle: (id: string) => void
  onEdit: (row: TaskRow) => void
  onDelete: (row: TaskRow) => void
}

export function TaskList({ rows, canEdit, onToggle, onEdit, onDelete }: TaskListProps) {
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <TaskItem
          key={row.id}
          row={row}
          canEdit={canEdit(row)}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
