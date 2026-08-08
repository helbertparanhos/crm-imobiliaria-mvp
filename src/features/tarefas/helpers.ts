import { differenceInCalendarDays, isToday, isTomorrow, parseISO } from 'date-fns'

import type { TaskRow } from './types'

/** Faixas da visão em timeline. */
export type TimelineBucket = 'atrasadas' | 'hoje' | 'amanha' | 'semana' | 'depois' | 'concluidas'

export const TIMELINE_BUCKETS: TimelineBucket[] = [
  'atrasadas',
  'hoje',
  'amanha',
  'semana',
  'depois',
  'concluidas',
]

export const TIMELINE_BUCKET_LABELS: Record<TimelineBucket, string> = {
  atrasadas: 'Atrasadas',
  hoje: 'Hoje',
  amanha: 'Amanhã',
  semana: 'Próximos 7 dias',
  depois: 'Mais adiante',
  concluidas: 'Concluídas',
}

export function taskBucket(row: TaskRow): TimelineBucket {
  if (row.status === 'concluida') return 'concluidas'
  if (row.overdue) return 'atrasadas'

  const due = parseISO(row.dueDate)

  if (isToday(due)) return 'hoje'
  if (isTomorrow(due)) return 'amanha'
  if (differenceInCalendarDays(due, new Date()) <= 7) return 'semana'

  return 'depois'
}

export function groupByBucket(rows: TaskRow[]): Array<{ bucket: TimelineBucket; rows: TaskRow[] }> {
  return TIMELINE_BUCKETS.map((bucket) => ({
    bucket,
    rows: rows.filter((row) => taskBucket(row) === bucket),
  })).filter((group) => group.rows.length > 0)
}
