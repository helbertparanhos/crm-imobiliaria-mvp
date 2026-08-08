import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useCurrentUser } from '@/lib/session'
import type { Role } from '@/types'

import {
  createCustomField,
  createStage,
  deleteCustomField,
  deleteStage,
  getSettings,
  inviteUser,
  moveStage,
  renameStage,
  toggleUserActive,
  updateOrganizationName,
  updateOwnProfile,
  updateUserRole,
} from '../repo'
import type { CustomFieldInput, InviteUserInput, ProfileInput } from './../types'

export const settingsKeys = {
  data: (userId: string) => ['settings', userId] as const,
}

export function useSettings() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: settingsKeys.data(user.id),
    queryFn: () => getSettings(),
  })
}

/** Etapas e campos personalizados aparecem em quase todas as telas. */
function useInvalidateSettings() {
  const queryClient = useQueryClient()

  return () => {
    for (const key of [['settings'], ['contacts'], ['pipeline'], ['tasks'], ['dashboard']]) {
      void queryClient.invalidateQueries({ queryKey: key })
    }
  }
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function useSettingsMutations() {
  const invalidate = useInvalidateSettings()

  const organizationName = useMutation({
    mutationFn: (name: string) => updateOrganizationName(name),
    onSuccess: () => {
      invalidate()
      toast.success('Dados da conta atualizados.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível salvar a conta.')),
  })

  const ownProfile = useMutation({
    mutationFn: (input: ProfileInput) => updateOwnProfile(input),
    onSuccess: () => {
      invalidate()
      toast.success('Perfil atualizado.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível salvar o perfil.')),
  })

  const invite = useMutation({
    mutationFn: (input: InviteUserInput) => inviteUser(input),
    onSuccess: (profile) => {
      invalidate()
      toast.success(`Convite enviado para ${profile.name}.`)
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível convidar o usuário.')),
  })

  const changeRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => updateUserRole(id, role),
    onSuccess: () => {
      invalidate()
      toast.success('Papel atualizado.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível alterar o papel.')),
  })

  const toggleActive = useMutation({
    mutationFn: (id: string) => toggleUserActive(id),
    onSuccess: (profile) => {
      invalidate()
      toast.success(profile.active ? 'Usuário reativado.' : 'Usuário desativado.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível alterar o usuário.')),
  })

  const addCustomField = useMutation({
    mutationFn: (input: CustomFieldInput) => createCustomField(input),
    onSuccess: () => {
      invalidate()
      toast.success('Campo personalizado criado.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível criar o campo.')),
  })

  const removeCustomField = useMutation({
    mutationFn: (id: string) => deleteCustomField(id),
    onSuccess: () => {
      invalidate()
      toast.success('Campo removido.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível remover o campo.')),
  })

  const addStage = useMutation({
    mutationFn: (name: string) => createStage(name),
    onSuccess: () => {
      invalidate()
      toast.success('Etapa criada.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível criar a etapa.')),
  })

  const rename = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameStage(id, name),
    onSuccess: () => {
      invalidate()
      toast.success('Etapa renomeada.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível renomear a etapa.')),
  })

  const reorder = useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: 'up' | 'down' }) =>
      moveStage(id, direction),
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível reordenar.')),
  })

  const removeStage = useMutation({
    mutationFn: (id: string) => deleteStage(id),
    onSuccess: () => {
      invalidate()
      toast.success('Etapa excluída.')
    },
    onError: (error) => toast.error(errorMessage(error, 'Não foi possível excluir a etapa.')),
  })

  return {
    organizationName,
    ownProfile,
    invite,
    changeRole,
    toggleActive,
    addCustomField,
    removeCustomField,
    addStage,
    rename,
    reorder,
    removeStage,
  }
}
