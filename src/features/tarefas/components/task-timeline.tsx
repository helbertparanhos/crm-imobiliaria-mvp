import { cn } from '@/lib/utils'

import { TIMELINE_BUCKET_LABELS, groupByBucket, type TimelineBucket } from '../helpers'
import type { TaskRow } from '../types'
import { TaskItem } from './task-item'

const BUCKET_MARKER: Record<TimelineBucket, string> = {
  atrasadas: 'bg-destructive',
  hoje: 'bg-amber-500',
  amanha: 'bg-chart-2',
  semana: 'bg-chart-3',
  depois: 'bg-muted-foreground',
  concluidas: 'bg-emerald-500',
}

type TaskTimelineProps = {
  rows: TaskRow[]
  canEdit: (row: TaskRow) => boolean
  onToggle: (id: string) => void
  onEdit: (row: TaskRow) => void
  onDelete: (row: TaskRow) => void
}

export function TaskTimeline({ rows, canEdit, onToggle, onEdit, onDelete }: TaskTimelineProps) {
  const groups = groupByBucket(rows)

  return (
    <div className="space-y-6">
      {groups.map(({ bucket, rows: bucketRows }) => (
        <section key={bucket} className="relative pl-6">
          <span
            className={cn('absolute top-1.5 left-0 size-3 rounded-full', BUCKET_MARKER[bucket])}
            aria-hidden="true"
          />
          <span
            className="absolute top-5 bottom-0 left-[5px] w-px bg-border"
            aria-hidden="true"
          />

          <h2 className="mb-3 text-sm font-semibold">
            {TIMELINE_BUCKET_LABELS[bucket]}
            <span className="ml-2 font-normal text-muted-foreground tabular-nums">
              {bucketRows.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {bucketRows.map((row) => (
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
        </section>
      ))}
    </div>
  )
}
