import type { ReactNode } from 'react'

type TooltipEntry = {
  name?: ReactNode
  value?: number | string
  color?: string
}

type ChartTooltipProps = {
  active?: boolean
  label?: ReactNode
  payload?: TooltipEntry[]
  /** Sufixo do valor, ex.: "leads". */
  unit?: string
}

/**
 * Tooltip em pt-BR. O texto fica em tinta neutra; a cor da série aparece só no
 * marcador ao lado — nunca no texto (regra da skill de dataviz).
 */
export function ChartTooltip({ active, label, payload, unit }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="mb-1 font-medium text-popover-foreground">{label}</p>
      <ul className="space-y-0.5">
        {payload.map((entry, index) => (
          <li key={index} className="flex items-center gap-2 text-muted-foreground">
            <span
              className="size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span>{entry.name}</span>
            <span className="ml-auto font-medium text-popover-foreground tabular-nums">
              {entry.value}
              {unit ? ` ${unit}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
