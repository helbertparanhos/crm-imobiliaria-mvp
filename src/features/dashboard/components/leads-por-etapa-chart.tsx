import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import type { StageDatum } from '../types'
import { ChartTooltip } from './chart-tooltip'

type LeadsPorEtapaChartProps = {
  data: StageDatum[]
}

/**
 * Magnitude por etapa — uma série só, então uma matiz só e sem legenda: a
 * identidade de cada barra vem do rótulo no eixo, não da cor.
 */
export function LeadsPorEtapaChart({ data }: LeadsPorEtapaChartProps) {
  const isEmpty = data.every((datum) => datum.count === 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leads por etapa</CardTitle>
        <CardDescription>Distribuição atual dos leads em aberto no funil.</CardDescription>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Nenhum lead em aberto no funil.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 32, bottom: 4, left: 8 }}
              barCategoryGap={8}
            >
              <CartesianGrid horizontal={false} stroke="var(--viz-grid)" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: 'var(--viz-ink)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--viz-axis)' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="stageName"
                width={110}
                tick={{ fill: 'var(--viz-ink)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--viz-axis)' }}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--viz-grid)', fillOpacity: 0.4 }}
                content={<ChartTooltip unit="leads" />}
              />
              <Bar
                dataKey="count"
                name="Leads"
                fill="var(--viz-series-1)"
                radius={[0, 4, 4, 0]}
                maxBarSize={22}
              >
                <LabelList
                  dataKey="count"
                  position="right"
                  fill="var(--viz-ink)"
                  fontSize={12}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
