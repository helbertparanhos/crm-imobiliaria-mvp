import { CircleCheck, ListChecks, TrendingUp, Users } from 'lucide-react'

import { KpiCard } from '@/components/shared/kpi-card'
import { formatCurrencyCompact, formatNumber } from '@/lib/format'

import type { DashboardKpis } from '../types'

export function KpiGrid({ kpis }: { kpis: DashboardKpis }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Contatos"
        value={formatNumber(kpis.totalContacts)}
        hint={`${formatNumber(kpis.newContacts)} novos no período`}
        icon={Users}
      />
      <KpiCard
        label="Leads em aberto"
        value={formatNumber(kpis.openLeads)}
        hint={`${formatCurrencyCompact(kpis.openLeadsValue)} em negociação`}
        icon={TrendingUp}
      />
      <KpiCard
        label="Ganhos no período"
        value={formatNumber(kpis.wonLeads)}
        hint={
          kpis.lostLeads > 0
            ? `${formatCurrencyCompact(kpis.wonValue)} · ${formatNumber(kpis.lostLeads)} perdidos`
            : formatCurrencyCompact(kpis.wonValue)
        }
        icon={CircleCheck}
        tone="positive"
      />
      <KpiCard
        label="Tarefas pendentes"
        value={formatNumber(kpis.pendingTasks)}
        hint={
          kpis.overdueTasks > 0
            ? `${formatNumber(kpis.overdueTasks)} atrasadas`
            : 'Nenhuma atrasada'
        }
        icon={ListChecks}
        tone={kpis.overdueTasks > 0 ? 'negative' : 'default'}
      />
    </div>
  )
}
