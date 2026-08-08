import { PageHeader } from '@/components/shared/page-header'
import { PhasePlaceholder } from '@/components/shared/phase-placeholder'

export function PipelinePage() {
  return (
    <>
      <PageHeader
        title="Pipeline"
        description="Funil em kanban — etapas configuráveis e cards de lead arrastáveis."
      />
      <PhasePlaceholder phase="Fase 1" />
    </>
  )
}
