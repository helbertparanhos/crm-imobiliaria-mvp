import { PageHeader } from '@/components/shared/page-header'
import { PhasePlaceholder } from '@/components/shared/phase-placeholder'

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Métricas de leads, distribuição por etapa do funil e tarefas pendentes."
      />
      <PhasePlaceholder phase="Fase 1" />
    </>
  )
}
