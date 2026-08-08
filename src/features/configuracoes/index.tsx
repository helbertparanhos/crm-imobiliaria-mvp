import { PageHeader } from '@/components/shared/page-header'
import { PhasePlaceholder } from '@/components/shared/phase-placeholder'

export function ConfiguracoesPage() {
  return (
    <>
      <PageHeader
        title="Configurações"
        description="Conta, perfil do usuário, papéis, campos personalizados e etapas do funil."
      />
      <PhasePlaceholder phase="Fase 1" />
    </>
  )
}
