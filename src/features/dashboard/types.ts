export type DashboardPeriod = '7d' | '30d' | '90d' | '12m'

export const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  '7d': 'Últimos 7 dias',
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  '12m': 'Últimos 12 meses',
}

export type DashboardKpis = {
  totalContacts: number
  newContacts: number
  openLeads: number
  openLeadsValue: number
  wonLeads: number
  wonValue: number
  lostLeads: number
  pendingTasks: number
  overdueTasks: number
}

/** Distribuição atual dos leads abertos por etapa do funil. */
export type StageDatum = {
  stageId: string
  stageName: string
  count: number
}

/** Um ponto da série temporal: leads criados vs. ganhos. */
export type EvolutionDatum = {
  label: string
  criados: number
  ganhos: number
}

export type DashboardData = {
  kpis: DashboardKpis
  byStage: StageDatum[]
  evolution: EvolutionDatum[]
}
