import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type KpiTone = 'default' | 'positive' | 'negative' | 'warning'

const TONE_CLASSES: Record<KpiTone, string> = {
  default: 'text-muted-foreground',
  positive: 'text-emerald-600 dark:text-emerald-400',
  negative: 'text-destructive',
  warning: 'text-amber-600 dark:text-amber-400',
}

type KpiCardProps = {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  tone?: KpiTone
}

export function KpiCard({ label, value, hint, icon: Icon, tone = 'default' }: KpiCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {hint && <p className={cn('text-xs', TONE_CLASSES[tone])}>{hint}</p>}
        </div>
        <Icon className={cn('size-5 shrink-0', TONE_CLASSES[tone])} aria-hidden="true" />
      </CardContent>
    </Card>
  )
}
