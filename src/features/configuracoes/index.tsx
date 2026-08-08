import { PageHeader } from '@/components/shared/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/lib/session'

import { CriticalTab } from './components/critical-tab'
import { CustomFieldsTab } from './components/custom-fields-tab'
import { OrganizationTab } from './components/organization-tab'
import { ProfileTab } from './components/profile-tab'
import { StagesTab } from './components/stages-tab'
import { UsersTab } from './components/users-tab'
import { useSettings, useSettingsMutations } from './hooks/use-settings'

export function ConfiguracoesPage() {
  const currentUser = useCurrentUser()
  const { data, isPending } = useSettings()
  const mutations = useSettingsMutations()

  if (isPending || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Configurações" description="Conta, perfil, papéis, campos e etapas." />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  const { permissions } = data

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="Conta, perfil do usuário, papéis, campos personalizados e etapas do funil."
      />

      <Tabs defaultValue="perfil" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="perfil">Perfil</TabsTrigger>
          <TabsTrigger value="conta">Conta</TabsTrigger>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="campos">Campos</TabsTrigger>
          <TabsTrigger value="etapas">Etapas</TabsTrigger>
          {permissions.canAccessCriticalSettings && (
            <TabsTrigger value="criticas">Críticas</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="perfil">
          <ProfileTab
            profile={data.profile}
            pending={mutations.ownProfile.isPending}
            onSave={(input) => mutations.ownProfile.mutate(input)}
          />
        </TabsContent>

        <TabsContent value="conta">
          <OrganizationTab
            organization={data.organization}
            canManage={permissions.canManageOrganization}
            pending={mutations.organizationName.isPending}
            onSave={(name) => mutations.organizationName.mutate(name)}
          />
        </TabsContent>

        <TabsContent value="usuarios">
          <UsersTab
            users={data.users}
            currentUser={currentUser}
            canManage={permissions.canManageUsers}
            pending={
              mutations.invite.isPending ||
              mutations.changeRole.isPending ||
              mutations.toggleActive.isPending
            }
            onInvite={(input) => mutations.invite.mutate(input)}
            onChangeRole={(id, role) => mutations.changeRole.mutate({ id, role })}
            onToggleActive={(id) => mutations.toggleActive.mutate(id)}
          />
        </TabsContent>

        <TabsContent value="campos">
          <CustomFieldsTab
            defs={data.customFieldDefs}
            canManage={permissions.canManageCustomFields}
            pending={mutations.addCustomField.isPending || mutations.removeCustomField.isPending}
            onAdd={(input) => mutations.addCustomField.mutate(input)}
            onRemove={(id) => mutations.removeCustomField.mutate(id)}
          />
        </TabsContent>

        <TabsContent value="etapas">
          <StagesTab
            stages={data.stages}
            canManage={permissions.canManageStages}
            pending={
              mutations.addStage.isPending ||
              mutations.rename.isPending ||
              mutations.reorder.isPending ||
              mutations.removeStage.isPending
            }
            onAdd={(name) => mutations.addStage.mutate(name)}
            onRename={(id, name) => mutations.rename.mutate({ id, name })}
            onMove={(id, direction) => mutations.reorder.mutate({ id, direction })}
            onRemove={(id) => mutations.removeStage.mutate(id)}
          />
        </TabsContent>

        {permissions.canAccessCriticalSettings && (
          <TabsContent value="criticas">
            <CriticalTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
