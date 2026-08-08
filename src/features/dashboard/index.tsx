import { useState } from 'react'

import { PageHeader } from '@/components/shared/page-header'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/lib/session'

import { EvolucaoChart } from './components/evolucao-chart'
import { KpiGrid } from './components/kpi-grid'
import { LeadsPorEtapaChart } from './components/leads-por-etapa-chart'
import { useDashboard } from './hooks/use-dashboard'
import { PERIOD_LABELS, type DashboardPeriod } from './types'

const PERIODS: DashboardPeriod[] = ['7d', '30d', '90d', '12m']

export function DashboardPage() {
  const currentUser = useCurrentUser()
  const [period, setPeriod] = useState<DashboardPeriod>('30d')

  const { data, isPending } = useDashboard(period)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Dashboard"
          description={
            currentUser.role === 'corretor'
              ? 'Métricas da sua carteira de contatos, leads e tarefas.'
              : 'Métricas de leads, etapas do funil e tarefas de toda a organização.'
          }
        />

        <Select value={period} onValueChange={(value) => setPeriod(value as DashboardPeriod)}>
          <SelectTrigger className="w-[190px]" aria-label="Filtrar por período">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERIODS.map((option) => (
              <SelectItem key={option} value={option}>
                {PERIOD_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPending || !data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          <KpiGrid kpis={data.kpis} />
          <div className="grid gap-4 lg:grid-cols-2">
            <LeadsPorEtapaChart data={data.byStage} />
            <EvolucaoChart data={data.evolution} />
          </div>
        </>
      )}
    </div>
  )
}
