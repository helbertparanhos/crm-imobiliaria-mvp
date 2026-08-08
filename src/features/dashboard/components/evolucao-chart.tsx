import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import type { EvolutionDatum } from '../types'
import { ChartTooltip } from './chart-tooltip'

/** O Recharts entrega x/y como `string | number` — daí a coerção abaixo. */
type EndLabelProps = {
  x?: string | number
  y?: string | number
  index?: number
}

/**
 * Rótulo direto na ponta da linha, além da legenda — assim a identidade da
 * série nunca depende só da cor. O texto vai em tinta neutra, não na cor da
 * série (regra da skill de dataviz).
 */
function makeEndLabel(text: string, lastIndex: number, offsetY: number) {
  return function EndLabel({ x, y, index }: EndLabelProps) {
    const px = Number(x)
    const py = Number(y)

    if (index !== lastIndex || Number.isNaN(px) || Number.isNaN(py)) {
      return null
    }

    return (
      <text
        x={px + 8}
        y={py + offsetY}
        dy={4}
        fontSize={11}
        fontWeight={500}
        fill="var(--viz-ink)"
        textAnchor="start"
      >
        {text}
      </text>
    )
  }
}

type EvolucaoChartProps = {
  data: EvolutionDatum[]
}

export function EvolucaoChart({ data }: EvolucaoChartProps) {
  const lastIndex = data.length - 1
  const isEmpty = data.every((datum) => datum.criados === 0 && datum.ganhos === 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução</CardTitle>
        <CardDescription>Leads criados e leads ganhos ao longo do período.</CardDescription>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Sem movimentação de leads neste período.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data} margin={{ top: 8, right: 64, bottom: 4, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--viz-ink)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--viz-axis)' }}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                width={32}
                tick={{ fill: 'var(--viz-ink)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: 'var(--viz-axis)', strokeWidth: 1 }}
                content={<ChartTooltip unit="leads" />}
              />
              <Legend
                verticalAlign="top"
                align="left"
                height={28}
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
              <Line
                type="monotone"
                dataKey="criados"
                name="Criados"
                stroke="var(--viz-series-1)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                label={makeEndLabel('Criados', lastIndex, -10)}
              />
              <Line
                type="monotone"
                dataKey="ganhos"
                name="Ganhos"
                stroke="var(--viz-series-2)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                label={makeEndLabel('Ganhos', lastIndex, 10)}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
